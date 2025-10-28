import io, os, base64, ssl, certifi, httpx
from rest_framework.views import APIView
from rest_framework.response import Response
from groq import Groq
from customClient.models import CustomClient

# Initialize Groq client
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    print("WARNING: GROQ_API_KEY not found in environment!")

# Disable SSL verification (development only!)
http_client = httpx.Client(
    verify=False,  
    timeout=30.0
)
client = Groq(api_key=GROQ_API_KEY, http_client=http_client)

# for production
# client = Groq(api_key=GROQ_API_KEY)

# Helper Functions

def get_client_from_header(request):
    if not getattr(request, 'client', None):
        return None, Response({'valid': False, 'error': 'Invalid or missing auth token'}, status=403)

    if not request.client.api_key:
        return None, Response({'error': 'Client does not have an API key. Please contact admin.'}, status=403)

    # Get API key from frontend-sent header
    api_key_from_header = request.headers.get("X-API-KEY")

    if not api_key_from_header:
        return None, Response({'error': 'Missing API key in request header'}, status=403)

    if request.client.api_key != api_key_from_header:
        return None, Response({'error': 'API key mismatch'}, status=403)
    
    return request.client, None

# requests : 30/minute and 14.4K/day
# tokens : 6K/minute and 500K/day
def generate_text_to_text(prompt, system_role):
    try: 
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": system_role},
                {"role": "user", "content": prompt}
            ],
            temperature=1,
            max_completion_tokens=128,
            top_p=1,
            stream=False
        )
        return completion.choices[0].message.content
    except Exception as e:
        raise Exception(f"Text generation failed: {str(e)}")

# Requests : 10/minute and 100/day
# Tokens : 1.2K/minute and 3.6K/day
def generate_text_to_speech(prompt, voice):
    try:
        response = client.audio.speech.create(
            model="playai-tts",
            voice=voice,
            input=prompt,
            response_format="wav"
        )

        audio_bytes = response.read()
        audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")

        return { "audio_base64": audio_base64 }

    except Exception as e:
        raise Exception(f"Speech generation failed: {str(e)}")

# Requests : 20/minute and 2K/day
def generate_speech_to_text(file):
    try:
        file_content = file.read()
        response = client.audio.transcriptions.create(
            model="whisper-large-v3",
            file=("audio.wav", io.BytesIO(file_content))
        )
        return response.text
    except Exception as e:
        raise Exception(f"Transcription failed: {str(e)}")

# APIs

# ----- TEXT TO TEXT -----
class TextToTextAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        prompt = request.data.get("prompt")
        if not prompt:
            return Response({"error": "Prompt is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # system message / personality
        # system_role = (
        #     "You are an angry, nonchalant assistant,"
        #     "who can use intense, frustrated, sarcastic, and humorous language."
        #     "You can include curse-like expressions like 'fuck' or 'heck' or 'damn'."
        # )

        try:
            output = generate_text_to_text(prompt, system_role)
            return Response({"response": output}, status=200)

        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- TEXT TO SPEECH -----
class TextToSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client
        
        prompt = request.data.get("prompt")
        if not prompt:
            return Response({"error": "Prompt is required"}, status=400)

        try:
            audio_data = generate_text_to_speech(prompt, "Thunder-PlayAI")
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}",}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- TEXT TO GEN SPEECH -----
class TextToGenSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client
        
        prompt = request.data.get("prompt")
        if not prompt:
            return Response({"error": "Prompt is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # system message / personality
        # system_role = (
        #     "You are an angry, nonchalant assistant,"
        #     "who can use intense, frustrated, sarcastic, and humorous language."
        #     "You can include curse-like expressions like 'fuck' or 'heck' or 'damn'."
        # )

        try:
            generated_text = generate_text_to_text(prompt, system_role)
            audio_data = generate_text_to_speech(generated_text, "Thunder-PlayAI")
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}", "generated_text": generated_text}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- SPEECH TO TEXT -----
class SpeechToTextAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client
        
        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)

        try:
            transcript = generate_speech_to_text(file)
            return Response({"transcript": transcript}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
            
# ----- SPEECH TO GEN TEXT -----
class SpeechToGenTextAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # system_role = (
        #     "You are an angry, nonchalant assistant,"
        #     "who can use intense, frustrated, sarcastic, and humorous language."
        #     "You can include curse-like expressions like 'fuck' or 'heck' or 'damn'."
        # )

        try:
            transcript = generate_speech_to_text(file)
            response = generate_text_to_text(transcript, system_role)
            return Response({"response": response}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- SPEECH TO SPEECH -----
class SpeechToSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)
            
        try:
            transcript = generate_speech_to_text(file)
            audio_data = generate_text_to_speech(transcript, "Thunder-PlayAI")
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}", "transcript": transcript}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# ----- SPEECH TO GEN SPEECH -----
class SpeechToGenSpeechAPI(APIView):
    def post(self, request):
        client, error = get_client_from_header(request)
        if error:
            return error
        request.client = client

        file = request.FILES.get("audio")
        if not file:
            return Response({"error": "audio file is required"}, status=400)

        system_role = request.data.get("system_role")
        if not system_role:
            return Response({"error": "system_role is required"}, status=400)

        # system_role = (
        #     "You are an angry, nonchalant assistant,"
        #     "who can use intense, frustrated, sarcastic, and humorous language."
        #     "You can include curse-like expressions like 'fuck' or 'heck' or 'damn'."
        # )

        try:
            transcript = generate_speech_to_text(file)
            response = generate_text_to_text(transcript, system_role)
            audio_data = generate_text_to_speech(response, "Thunder-PlayAI")
            return Response({"audio": f"data:audio/wav;base64,{audio_data['audio_base64']}", "response": response}, status=200)
        except Exception as e:
            return Response({"error": str(e)}, status=500)