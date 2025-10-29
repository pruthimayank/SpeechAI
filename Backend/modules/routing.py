from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/text-to-text/$', consumers.TextToTextConsumer.as_asgi()),
    re_path(r'ws/speech-to-speech/$', consumers.SpeechToSpeechConsumer.as_asgi()),
    # Note: speech-to-speech WebSocket now handles speech-to-gen-speech (speech -> transcript -> AI -> TTS)
]

