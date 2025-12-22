# Response Options Feature

The response options feature allows the AI to provide clickable quick-reply buttons that users can click to automatically send a response, reducing typing for multiple-choice questions or common follow-up actions.

## How It Works

When an assistant message includes response options, they appear as clickable buttons below the message. Clicking a button automatically sends that option's value as a user message.

## Backend Integration

### Option 1: Structured Data in Stream (Recommended)

The backend can send response options directly in the stream event:

```python
# In your Python backend, when sending a message chunk event:
{
    "event": "message_chunk",
    "data": {
        "id": "msg_123",
        "thread_id": "thread_456",
        "agent": "coordinator",
        "role": "assistant",
        "content": "Which type of analysis would you like?",
        "response_options": [
            {"text": "Price Analysis", "value": "I want a price analysis"},
            {"text": "Market Trends", "value": "I want market trends analysis"},
            {"text": "Card Valuation", "value": "I want card valuation"}
        ],
        "finish_reason": "stop"
    }
}
```

### Option 2: Parse from Message Content

The frontend can automatically parse response options from the message content if the AI includes them in a structured format:

#### JSON Block Format:
```markdown
Here are your options:

```json
{
  "responseOptions": [
    {"text": "Option 1", "value": "I choose option 1"},
    {"text": "Option 2", "value": "I choose option 2"}
  ]
}
```
```

#### Markdown List Format:
```markdown
Please choose one:
- Price Analysis
- Market Trends  
- Card Valuation
```

The frontend will automatically extract these and convert them to clickable buttons.

## Frontend Usage

Response options are automatically displayed for assistant messages that have the `responseOptions` field populated. No additional frontend code is needed - the feature is built into the message display component.

## Example Use Cases

1. **Multiple Choice Questions**: "Which card set would you like to analyze?"
   - Options: "Base Set", "Jungle", "Fossil"

2. **Follow-up Actions**: "Would you like me to dive deeper into any specific aspect?"
   - Options: "Yes, analyze pricing", "Yes, check market trends", "No, that's enough"

3. **Clarification Requests**: "Which time period are you interested in?"
   - Options: "Last 30 days", "Last 6 months", "Last year", "All time"

## ResponseOption Type

```typescript
interface ResponseOption {
  text: string;        // Display text on the button
  value: string;       // Message sent when clicked
  description?: string; // Optional description (currently not displayed but can be used)
}
```

## Notes

- Response options only appear for assistant messages
- Options are hidden while the message is still streaming
- Clicking an option immediately sends the message (no confirmation needed)
- The options are automatically parsed from content if not provided in the stream event

