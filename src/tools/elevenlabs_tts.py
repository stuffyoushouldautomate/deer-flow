# Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
# SPDX-License-Identifier: MIT

"""
Text-to-Speech module using ElevenLabs TTS API.
"""

import base64
import logging
from typing import Any, Dict, Optional

try:
    from elevenlabs import generate, Voice, VoiceSettings
    from elevenlabs.client import ElevenLabs
except ImportError:
    # Fallback if elevenlabs is not installed
    generate = None
    Voice = None
    VoiceSettings = None
    ElevenLabs = None

logger = logging.getLogger(__name__)


class ElevenLabsTTS:
    """
    Client for ElevenLabs Text-to-Speech API.
    """

    def __init__(
        self,
        api_key: str,
        voice_id: Optional[str] = None,
        model: str = "eleven_multilingual_v2",
    ):
        """
        Initialize the ElevenLabs TTS client.

        Args:
            api_key: ElevenLabs API key
            voice_id: Voice ID to use (defaults to "21m00Tcm4TlvDq8ikWAM" - Rachel)
            model: Model to use (defaults to "eleven_multilingual_v2")
        """
        if ElevenLabs is None:
            raise ImportError(
                "elevenlabs package is not installed. Install it with: pip install elevenlabs"
            )

        self.api_key = api_key
        self.client = ElevenLabs(api_key=api_key)
        self.voice_id = voice_id or "21m00Tcm4TlvDq8ikWAM"  # Default: Rachel voice
        self.model = model

    def text_to_speech(
        self,
        text: str,
        encoding: str = "mp3",
        speed_ratio: float = 1.0,
        volume_ratio: float = 1.0,
        pitch_ratio: float = 1.0,
        text_type: str = "plain",
        with_frontend: int = 1,
        frontend_type: str = "unitTson",
        uid: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Convert text to speech using ElevenLabs TTS API.

        Args:
            text: Text to convert to speech
            encoding: Audio encoding format (ElevenLabs uses mp3 by default)
            speed_ratio: Speech speed/stability (0.0-1.0, mapped to stability)
            volume_ratio: Not directly supported, but can be adjusted via voice settings
            pitch_ratio: Not directly supported by ElevenLabs
            text_type: Text type (plain or ssml) - ElevenLabs supports SSML
            with_frontend: Not used by ElevenLabs
            frontend_type: Not used by ElevenLabs
            uid: Not used by ElevenLabs

        Returns:
            Dictionary containing the API response and base64-encoded audio data
        """
        try:
            # Clean text
            sanitized_text = text.replace("\r\n", " ").replace("\n", " ")
            logger.debug(f"Sending TTS request for text: {sanitized_text[:50]}...")

            # Map speed_ratio to stability (inverse relationship)
            # Higher speed = lower stability for more variation
            # ElevenLabs stability range: 0.0-1.0 (default 0.5)
            stability = max(0.0, min(1.0, 1.0 - (speed_ratio - 1.0) * 0.5))

            # Generate audio using ElevenLabs
            audio_bytes = generate(
                text=sanitized_text,
                voice=Voice(
                    voice_id=self.voice_id,
                    settings=VoiceSettings(
                        stability=stability,
                        similarity_boost=0.75,  # Default similarity
                        style=0.0,  # Default style
                        use_speaker_boost=True,
                    ),
                ),
                model=self.model,
                api_key=self.api_key,
            )

            # Convert audio bytes to base64
            audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")

            return {
                "success": True,
                "response": {"status": "success"},
                "audio_data": audio_base64,
            }

        except Exception as e:
            logger.exception(f"Error in ElevenLabs TTS API call: {str(e)}")
            return {
                "success": False,
                "error": f"ElevenLabs TTS API call error: {str(e)}",
                "audio_data": None,
            }

    @property
    def voice_type(self) -> str:
        """Get current voice ID."""
        return self.voice_id

    @voice_type.setter
    def voice_type(self, value: str):
        """Set voice ID (for compatibility with Volcengine interface)."""
        self.voice_id = value

