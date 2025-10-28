from django.urls import path
from .views import *

urlpatterns = [
    path('prompt/text-to-text/', TextToTextAPI.as_view(), name='text-to-text'),
    path('prompt/text-to-speech/', TextToSpeechAPI.as_view(), name='text-to-speech'),
    path('prompt/text-to-gen-speech/', TextToGenSpeechAPI.as_view(), name='text-to-gen-speech'),
    path('prompt/speech-to-text/', SpeechToTextAPI.as_view(), name='speech-to-text'),
    path('prompt/speech-to-gen-text/', SpeechToGenTextAPI.as_view(), name='speech-to-gen-text'),
    path('prompt/speech-to-speech/', SpeechToSpeechAPI.as_view(), name='speech-to-speech'),
    path('prompt/speech-to-gen-speech/', SpeechToGenSpeechAPI.as_view(), name='speech-to-gen-speech'),
]
