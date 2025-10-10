from django.urls import path
from .views import *

urlpatterns = [
    path('text-to-text/', TextToTextAPI.as_view(), name='text-to-text'),
    path('text-to-speech/', TextToSpeechAPI.as_view(), name='text-to-speech'),
    path('text-to-gen-speech/', TextToGenSpeechAPI.as_view(), name='text-to-gen-speech'),
    # path('speech-to-tex/', SpeechToTextAPI.as_view(), name='speech-to-speech'),
]
