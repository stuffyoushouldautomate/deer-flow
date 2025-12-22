# ElevenLabs TTS Integration

This guide explains how to use ElevenLabs TTS instead of Volcengine TTS in Trade Pro.

## Overview

ElevenLabs provides high-quality, natural-sounding text-to-speech with:
- **Natural voices**: Human-like speech quality
- **Multilingual support**: Supports multiple languages
- **Voice cloning**: Use custom voices
- **SSML support**: Advanced text formatting
- **Longer text**: Supports up to 5000 characters per request

## Setup

### 1. Get ElevenLabs API Key

1. Sign up at [ElevenLabs](https://elevenlabs.io/)
2. Navigate to your profile settings
3. Generate an API key
4. Copy the API key

### 2. Install Dependencies

The `elevenlabs` package is already included in `pyproject.toml`. Install it:

```bash
uv sync
```

Or manually:
```bash
pip install elevenlabs
```

### 3. Configure Environment Variables

Add to your `.env` file:

```bash
# ElevenLabs TTS Configuration (Preferred)
ELEVENLABS_API_KEY=your_api_key_here
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Optional: Default is Rachel
ELEVENLABS_MODEL=eleven_multilingual_v2  # Optional: Default model

# For podcast generation (optional)
ELEVENLABS_MALE_VOICE_ID=pNInz6obpgDQGcFmaJgB  # Adam voice
ELEVENLABS_FEMALE_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Rachel voice
```

### 4. Remove Volcengine Variables (Optional)

You can remove or comment out the Volcengine variables:

```bash
# Optional, volcengine TTS for generating podcast (deprecated - using ElevenLabs)
# VOLCENGINE_TTS_APPID=xxx
# VOLCENGINE_TTS_ACCESS_TOKEN=xxx
# VOLCENGINE_TTS_CLUSTER=volcano_tts
# VOLCENGINE_TTS_VOICE_TYPE=BV700_V2_streaming
```

## Voice Selection

### Popular ElevenLabs Voices

- **Rachel** (21m00Tcm4TlvDq8ikWAM) - Default, clear female voice
- **Adam** (pNInz6obpgDQGcFmaJgB) - Deep male voice
- **Antoni** (ErXwobaYiN019PkySvjV) - Warm male voice
- **Bella** (EXAVITQu4vr4xnSDxMaL) - Soft female voice
- **Domi** (AZnzlk1XvdvUeBnXmlld) - Strong female voice

Browse all voices at: https://elevenlabs.io/voice-library

### Finding Voice IDs

1. Go to [ElevenLabs Voice Library](https://elevenlabs.io/voice-library)
2. Click on a voice you like
3. Copy the Voice ID from the URL or voice settings

## Usage

### API Endpoint

The `/api/tts` endpoint automatically uses ElevenLabs if `ELEVENLABS_API_KEY` is set:

```bash
curl -X POST http://localhost:8000/api/tts \
  -H "Content-Type: application/json" \
  -d '{
    "text": "This is a test of ElevenLabs text-to-speech.",
    "speed_ratio": 1.0,
    "volume_ratio": 1.0,
    "pitch_ratio": 1.0
  }' \
  --output speech.mp3
```

### Podcast Generation

Podcast generation automatically uses ElevenLabs if configured:

```bash
curl -X POST http://localhost:8000/api/podcast/generate \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Your podcast content here..."
  }'
```

## Fallback Behavior

The system supports both ElevenLabs and Volcengine:

1. **ElevenLabs** (if `ELEVENLABS_API_KEY` is set) - **Preferred**
2. **Volcengine** (if `VOLCENGINE_TTS_APPID` is set) - **Fallback**

If neither is configured, the TTS endpoint will return an error.

## Parameter Mapping

### Speed Ratio
- **ElevenLabs**: Mapped to `stability` (0.0-1.0)
- Higher speed = lower stability = more variation
- Default: 0.5

### Volume Ratio
- **ElevenLabs**: Not directly supported
- Can be adjusted via voice settings if needed

### Pitch Ratio
- **ElevenLabs**: Not directly supported
- Use different voices for pitch variation

### Text Type
- **ElevenLabs**: Supports both `plain` and `ssml`
- SSML allows advanced formatting

## Advantages of ElevenLabs

✅ **Better Quality**: More natural-sounding voices  
✅ **Longer Text**: Supports up to 5000 characters (vs 1024 for Volcengine)  
✅ **More Voices**: Large library of pre-made voices  
✅ **Voice Cloning**: Can clone custom voices  
✅ **Multilingual**: Better multilingual support  
✅ **SSML Support**: Advanced text formatting  

## Cost Considerations

ElevenLabs pricing:
- **Free Tier**: 10,000 characters/month
- **Starter**: $5/month - 30,000 characters
- **Creator**: $22/month - 100,000 characters
- **Pro**: $99/month - 500,000 characters

Monitor usage at: https://elevenlabs.io/app/usage

## Troubleshooting

### Error: "elevenlabs package is not installed"

**Solution**: Install the package:
```bash
uv sync
# or
pip install elevenlabs
```

### Error: "ELEVENLABS_API_KEY is not set"

**Solution**: Add your API key to `.env`:
```bash
ELEVENLABS_API_KEY=your_api_key_here
```

### Error: "Invalid API key"

**Solution**: 
1. Verify your API key at https://elevenlabs.io/app/settings/api-keys
2. Make sure the key is copied correctly (no extra spaces)

### Audio Quality Issues

**Solution**:
1. Try different voices
2. Adjust `stability` via `speed_ratio` parameter
3. Use SSML for better control

## Migration from Volcengine

1. **Get ElevenLabs API key** (see Setup section)
2. **Add to `.env`**:
   ```bash
   ELEVENLABS_API_KEY=your_key_here
   ```
3. **Test the endpoint**:
   ```bash
   curl -X POST http://localhost:8000/api/tts \
     -H "Content-Type: application/json" \
     -d '{"text": "Test"}'
   ```
4. **Remove Volcengine variables** (optional):
   - Comment out or remove `VOLCENGINE_TTS_*` variables
5. **Restart the server**

## Example Configuration

```bash
# .env file
ELEVENLABS_API_KEY=sk_xxxxxxxxxxxxxxxxxxxxx
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Rachel
ELEVENLABS_MODEL=eleven_multilingual_v2

# For podcast (optional)
ELEVENLABS_MALE_VOICE_ID=pNInz6obpgDQGcFmaJgB  # Adam
ELEVENLABS_FEMALE_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Rachel
```

## Next Steps

1. ✅ Get ElevenLabs API key
2. ✅ Add to `.env` file
3. ✅ Install dependencies (`uv sync`)
4. ✅ Test TTS endpoint
5. ✅ Configure voice IDs for podcast generation
6. ✅ Remove Volcengine variables (optional)

Enjoy high-quality text-to-speech with ElevenLabs! 🎙️

