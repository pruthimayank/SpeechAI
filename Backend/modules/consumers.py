import json
import base64
import io
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from customClient.models import CustomClient
from customAdmin.models import SubscriptionPlan
from authentication.models import CustomSession
from datetime import datetime
from .views import (
    generate_text_to_text,
    generate_speech_to_text,
    generate_text_to_speech,
    _today_str,
    _reset_usage_if_needed,
    _is_module_enabled,
    _get_daily_limit,
    MODULE_KEYS,
    process_speech_to_gen_speech,
)

class TextToTextConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Debug: Log connection attempt
        origin = None
        for header_name, header_value in self.scope.get("headers", []):
            if header_name == b"origin":
                origin = header_value.decode("utf-8")
                break
        
        print(f"WebSocket connection attempt - Origin: {origin}")
        print(f"Query string: {self.scope.get('query_string', b'').decode()}")
        
        # Get token from query params
        query_string = self.scope.get('query_string', b'').decode()
        token = None
        api_key = None
        
        import urllib.parse
        try:
            for param in query_string.split('&'):
                if '=' in param:
                    key, value = param.split('=', 1)
                    # URL decode the value
                    value = urllib.parse.unquote(value)
                    if key == 'token':
                        token = value
                    elif key == 'api_key':
                        api_key = value
        except Exception as e:
            print(f"❌ Error parsing query string: {e}")
            await self.close(code=4000, reason="Invalid query parameters")
            return
        
        if not token:
            print("❌ No token provided")
            await self.close(code=4001, reason="Missing authentication token")
            return
        
        print(f"✅ Token found: {token[:20]}...")
        print(f"✅ API Key found: {api_key is not None}")
        
        # Authenticate client BEFORE accepting connection
        try:
            client = await self.get_client_from_token(token, api_key)
            if not client:
                print("❌ Client authentication failed")
                await self.close(code=4003, reason="Invalid or expired token")
                return
            
            self.client = client
            # Accept connection AFTER successful authentication
            await self.accept()
            print(f"✅ WebSocket connected for client: {client.email}")
        except Exception as e:
            print(f"❌ Exception during connection: {e}")
            import traceback
            traceback.print_exc()
            # Only close if we haven't accepted yet
            if self.scope.get("type") == "websocket" and hasattr(self, 'client'):
                try:
                    await self.close(code=4003, reason=f"Authentication error: {str(e)}")
                except:
                    pass
            return
    
    @database_sync_to_async
    def get_client_from_token(self, token, api_key):
        try:
            # Find session by token
            session = CustomSession.objects.select_related('client').filter(
                auth_token=token
            ).first()
            
            print(f"  - Session found: {session is not None}")
            if session:
                print(f"  - Session valid: {session.is_valid()}")
                print(f"  - Session client: {session.client.email if session.client else 'None'}")
            
            if not session:
                print("  - No session found for token")
                return None
                
            if not session.is_valid():
                print("  - Session is invalid/expired")
                return None
            
            client = session.client
            if not client:
                print("  - Session has no associated client")
                return None
            
            # Verify API key
            if not client.api_key:
                print("  - Client has no API key")
                return None
            
            if api_key and client.api_key != api_key:
                print("  - API key mismatch")
                print(f"    Expected: {client.api_key[:20]}...")
                print(f"    Received: {api_key[:20]}...")
                return None
            
            print(f"  - Authentication successful for {client.email}")
            return client
        except Exception as e:
            print(f"  - Exception in get_client_from_token: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    @database_sync_to_async
    def enforce_and_increment_usage(self, client, module_key, increment_by=2):
        plan = client.get_effective_plan()
        if not plan:
            raise Exception('Client has no subscription plan')
        if not _is_module_enabled(plan, module_key):
            raise Exception('Module not enabled for current plan')
        _reset_usage_if_needed(client)
        usage = client.usage or {}
        modules_usage = usage.setdefault('modules', {})
        module_usage = modules_usage.setdefault(module_key, {})
        requests_today = int(module_usage.get('requests_today', 0))
        limit = _get_daily_limit(plan, module_key)
        if limit is not None and requests_today >= int(limit):
            raise Exception('Daily request limit reached')
        module_usage['requests_today'] = requests_today + increment_by
        modules_usage[module_key] = module_usage
        usage['modules'] = modules_usage
        client.usage = usage
        client.save(update_fields=['usage'])
    
    async def generate_response_stream(self, messages, system_role):
        """Generate text-to-text response using the streaming API"""
        try:
            from groq import Groq
            import os
            import asyncio
            
            # Use the same logic as the TextToTextStreamAPI
            # Build message list with system role and conversation history
            message_list = [{"role": "system", "content": system_role}]
            
            # Append conversation history if provided
            if isinstance(messages, list):
                for msg in messages:
                    if isinstance(msg, dict) and "role" in msg and "content" in msg:
                        message_list.append({
                            "role": msg["role"],
                            "content": msg["content"]
                        })
            elif isinstance(messages, str):
                # For backward compatibility
                message_list.append({"role": "user", "content": messages})
            
            # Create Groq client and stream
            groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
            loop = asyncio.get_event_loop()
            
            def _create_stream():
                return groq_client.chat.completions.create(
                    model="llama-3.1-8b-instant",
                    messages=message_list,
                    temperature=1,
                    max_completion_tokens=128,
                    top_p=1,
                    stream=True
                )
            
            stream = await loop.run_in_executor(None, _create_stream)
            
            # Process stream
            for chunk in stream:
                if chunk.choices[0].delta.content:
                    content = chunk.choices[0].delta.content
                    yield content
            
            yield None  # Signal completion
        except Exception as e:
            raise Exception(f"Text generation failed: {str(e)}")
    
    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            
            # Handle ping/pong for keepalive
            if data.get('type') == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))
                return
            
            messages = data.get('messages', [])
            prompt = data.get('prompt')  # For backward compatibility
            system_role = data.get('system_role')
            
            # Handle both new format (messages array) and old format (single prompt)
            if not messages and prompt:
                messages = [{"role": "user", "content": prompt}]
            
            if not messages:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': 'Messages or prompt is required'
                }))
                return
            
            if not system_role:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': 'system_role is required'
                }))
                return
            
            # Enforce usage limits - WebSocket services count as +2 usage
            try:
                await self.enforce_and_increment_usage(self.client, MODULE_KEYS['text-to-text'], increment_by=2)
            except Exception as e:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': str(e)
                }))
                return
            
            # Send start signal
            await self.send(text_data=json.dumps({
                'type': 'start',
                'message': 'Generating response...'
            }))
            
            # Generate streaming response
            try:
                full_response = ""
                async for content in self.generate_response_stream(messages, system_role):
                    if content is None:  # Completion signal
                        await self.send(text_data=json.dumps({
                            'type': 'done',
                            'full_response': full_response,
                            'messages': messages + [{"role": "assistant", "content": full_response}]
                        }))
                        break
                    
                    full_response += content
                    await self.send(text_data=json.dumps({
                        'type': 'chunk',
                        'content': content
                    }))
            except Exception as e:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': str(e)
                }))
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON format'
            }))
        except Exception as e:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': f'Unexpected error: {str(e)}'
            }))
    
    async def disconnect(self, close_code):
        pass


class SpeechToSpeechConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # Debug: Log connection attempt
        origin = None
        for header_name, header_value in self.scope.get("headers", []):
            if header_name == b"origin":
                origin = header_value.decode("utf-8")
                break
        
        print(f"🔌 SpeechToGenSpeech WebSocket connection attempt - Origin: {origin}")
        
        query_string = self.scope.get('query_string', b'').decode()
        token = None
        api_key = None
        
        import urllib.parse
        try:
            for param in query_string.split('&'):
                if '=' in param:
                    key, value = param.split('=', 1)
                    # URL decode the value
                    value = urllib.parse.unquote(value)
                    if key == 'token':
                        token = value
                    elif key == 'api_key':
                        api_key = value
        except Exception as e:
            print(f"❌ Error parsing query string: {e}")
            await self.close(code=4000, reason="Invalid query parameters")
            return
        
        if not token:
            print("❌ No token provided")
            await self.close(code=4001, reason="Missing authentication token")
            return
        
        print(f"✅ Token found: {token[:20]}...")
        print(f"✅ API Key found: {api_key is not None}")
        
        # Authenticate client BEFORE accepting connection
        try:
            client = await self.get_client_from_token(token, api_key)
            if not client:
                print("❌ Client authentication failed")
                await self.close(code=4003, reason="Invalid or expired token")
                return
            
            self.client = client
            # Accept connection AFTER successful authentication
            await self.accept()
            print(f"✅ SpeechToGenSpeech WebSocket connected for client: {client.email}")
        except Exception as e:
            print(f"❌ Exception during connection: {e}")
            import traceback
            traceback.print_exc()
            # Only close if we haven't accepted yet
            if self.scope.get("type") == "websocket":
                try:
                    await self.close(code=4003, reason=f"Authentication error: {str(e)}")
                except:
                    pass
            return
    
    @database_sync_to_async
    def get_client_from_token(self, token, api_key):
        try:
            session = CustomSession.objects.select_related('client').filter(
                auth_token=token
            ).first()
            
            print(f"  - Session found: {session is not None}")
            if session:
                print(f"  - Session valid: {session.is_valid()}")
                print(f"  - Session client: {session.client.email if session.client else 'None'}")
            
            if not session:
                print("  - No session found for token")
                return None
                
            if not session.is_valid():
                print("  - Session is invalid/expired")
                return None
            
            client = session.client
            if not client:
                print("  - Session has no associated client")
                return None
            
            # Verify API key
            if not client.api_key:
                print("  - Client has no API key")
                return None
            
            if api_key and client.api_key != api_key:
                print("  - API key mismatch")
                print(f"    Expected: {client.api_key[:20]}...")
                print(f"    Received: {api_key[:20]}...")
                return None
            
            print(f"  - Authentication successful for {client.email}")
            return client
        except Exception as e:
            print(f"  - Exception in get_client_from_token: {e}")
            import traceback
            traceback.print_exc()
            return None
    
    @database_sync_to_async
    def enforce_and_increment_usage(self, client, module_key, increment_by=2):
        plan = client.get_effective_plan()
        if not plan:
            raise Exception('Client has no subscription plan')
        if not _is_module_enabled(plan, module_key):
            raise Exception('Module not enabled for current plan')
        _reset_usage_if_needed(client)
        usage = client.usage or {}
        modules_usage = usage.setdefault('modules', {})
        module_usage = modules_usage.setdefault(module_key, {})
        requests_today = int(module_usage.get('requests_today', 0))
        limit = _get_daily_limit(plan, module_key)
        # Check limit - ensure we don't exceed limit after increment
        if limit is not None and (requests_today + increment_by) > int(limit):
            raise Exception('Daily request limit reached')
        module_usage['requests_today'] = requests_today + increment_by
        modules_usage[module_key] = module_usage
        usage['modules'] = modules_usage
        client.usage = usage
        client.save(update_fields=['usage'])
    
    @database_sync_to_async
    def _call_process_speech_to_gen_speech(self, client, audio_file, system_role, messages=None):
        """Call process_speech_to_gen_speech from views.py which handles all processing and usage tracking"""
        return process_speech_to_gen_speech(client, audio_file, system_role, messages)
    
    async def process_speech_to_gen_speech(self, audio_base64, system_role, messages=None):
        """Process speech-to-generated-speech using function from views.py"""
        try:
            import asyncio
            
            # Decode audio
            audio_bytes = base64.b64decode(audio_base64)
            
            # Create file-like object
            audio_file = io.BytesIO(audio_bytes)
            audio_file.name = "audio.wav"
            
            # Call the function from views.py which handles:
            # - Usage tracking and limits
            # - Subscription plan checks
            # - All processing steps
            transcript, generated_text, audio_base64_result = await self._call_process_speech_to_gen_speech(
                self.client, audio_file, system_role, messages
            )
            
            # Send transcript first
            await self.send(text_data=json.dumps({
                'type': 'transcript',
                'transcript': transcript
            }))
            
            # Send generated text
            await self.send(text_data=json.dumps({
                'type': 'generated_text',
                'text': generated_text
            }))
            
            return transcript, generated_text, audio_base64_result
        except Exception as e:
            raise Exception(f"Speech-to-generated-speech processing failed: {str(e)}")
    
    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            
            # Handle ping/pong for keepalive
            if data.get('type') == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))
                return
            
            message_type = data.get('type')
            
            if message_type == 'audio':
                audio_base64 = data.get('audio')
                system_role = data.get('system_role')
                messages = data.get('messages', [])  # Optional message history
                
                if not audio_base64:
                    await self.send(text_data=json.dumps({
                        'type': 'error',
                        'message': 'Audio data is required'
                    }))
                    return
                
                if not system_role:
                    await self.send(text_data=json.dumps({
                        'type': 'error',
                        'message': 'system_role is required'
                    }))
                    return
                
                # Send start signal
                await self.send(text_data=json.dumps({
                    'type': 'start',
                    'message': 'Processing audio...'
                }))
                
                # Process audio (speech -> transcript -> AI generates text -> TTS)
                # Usage tracking and limits are handled inside process_speech_to_gen_speech in views.py
                try:
                    transcript, generated_text, audio_base64_result = await self.process_speech_to_gen_speech(
                        audio_base64, system_role, messages
                    )
                    
                    # Build updated messages array
                    updated_messages = messages + [
                        {"role": "user", "content": transcript},
                        {"role": "assistant", "content": generated_text}
                    ]
                    
                    # Send audio result
                    await self.send(text_data=json.dumps({
                        'type': 'audio',
                        'audio': f"data:audio/wav;base64,{audio_base64_result}",
                        'transcript': transcript,
                        'generated_text': generated_text,
                        'messages': updated_messages
                    }))
                    
                    # Send completion
                    await self.send(text_data=json.dumps({
                        'type': 'done',
                        'message': 'Processing complete'
                    }))
                except Exception as e:
                    await self.send(text_data=json.dumps({
                        'type': 'error',
                        'message': str(e)
                    }))
            else:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': 'Invalid message type'
                }))
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON format'
            }))
        except Exception as e:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': f'Unexpected error: {str(e)}'
            }))
    
    async def disconnect(self, close_code):
        pass

