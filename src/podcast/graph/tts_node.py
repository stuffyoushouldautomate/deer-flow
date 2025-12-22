# Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
# SPDX-License-Identifier: MIT

import base64
import logging
import os

from src.podcast.graph.state import PodcastState
from src.tools.elevenlabs_tts import ElevenLabsTTS
from src.tools.tts import VolcengineTTS

logger = logging.getLogger(__name__)


def tts_node(state: PodcastState):
    logger.info("Generating audio chunks for podcast...")
    tts_client = _create_tts_client()
    
    # Get voice IDs for male/female if using ElevenLabs
    male_voice_id = os.getenv("ELEVENLABS_MALE_VOICE_ID", "pNInz6obpgDQGcFmaJgB")  # Adam
    female_voice_id = os.getenv("ELEVENLABS_FEMALE_VOICE_ID", "21m00Tcm4TlvDq8ikWAM")  # Rachel
    
    for line in state["script"].lines:
        # Set voice based on speaker gender
        if isinstance(tts_client, ElevenLabsTTS):
            # Use different voice IDs for male/female
            tts_client.voice_id = (
                male_voice_id if line.speaker == "male" else female_voice_id
            )
        else:
            # Volcengine voice types
            tts_client.voice_type = (
                "BV002_streaming" if line.speaker == "male" else "BV001_streaming"
            )
        
        result = tts_client.text_to_speech(line.paragraph, speed_ratio=1.05)
        if result["success"]:
            audio_data = result["audio_data"]
            audio_chunk = base64.b64decode(audio_data)
            state["audio_chunks"].append(audio_chunk)
        else:
            logger.error(result["error"])
    return {
        "audio_chunks": state["audio_chunks"],
    }


def _create_tts_client():
    # Try ElevenLabs first (preferred)
    elevenlabs_api_key = os.getenv("ELEVENLABS_API_KEY", "")
    if elevenlabs_api_key:
        voice_id = os.getenv("ELEVENLABS_VOICE_ID", "")
        model = os.getenv("ELEVENLABS_MODEL", "eleven_multilingual_v2")
        # Map male/female to different voice IDs if configured
        # Default voices: Rachel (21m00Tcm4TlvDq8ikWAM) for female, 
        # Adam (pNInz6obpgDQGcFmaJgB) for male
        default_voice = voice_id if voice_id else "21m00Tcm4TlvDq8ikWAM"
        return ElevenLabsTTS(
            api_key=elevenlabs_api_key,
            voice_id=default_voice,
            model=model,
        )
    
    # Fallback to Volcengine
    app_id = os.getenv("VOLCENGINE_TTS_APPID", "")
    if not app_id:
        raise Exception("Either ELEVENLABS_API_KEY or VOLCENGINE_TTS_APPID must be set")
    access_token = os.getenv("VOLCENGINE_TTS_ACCESS_TOKEN", "")
    if not access_token:
        raise Exception("VOLCENGINE_TTS_ACCESS_TOKEN is not set")
    cluster = os.getenv("VOLCENGINE_TTS_CLUSTER", "volcano_tts")
    voice_type = "BV001_streaming"
    return VolcengineTTS(
        appid=app_id,
        access_token=access_token,
        cluster=cluster,
        voice_type=voice_type,
    )
