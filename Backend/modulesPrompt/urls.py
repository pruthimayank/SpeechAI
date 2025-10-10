from django.urls import path
from .views import *

urlpatterns = [
    path('text-to-text/', TextToTextAPI.as_view(), name='text-to-text'),
    path('text-to-speech/', TextToSpeechAPI.as_view(), name='text-to-speech'),
    path('text-to-gen-speech/', TextToGenSpeechAPI.as_view(), name='text-to-gen-speech'),
    path('speech-to-text/', SpeechToTextAPI.as_view(), name='speech-to-text'),
    path('speech-to-gen-text/', SpeechToGenTextAPI.as_view(), name='speech-to-gen-text'),
]
