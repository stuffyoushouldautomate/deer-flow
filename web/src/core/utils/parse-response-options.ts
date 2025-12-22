// Copyright (c) 2025 Bytedance Ltd. and/or its affiliates
// SPDX-License-Identifier: MIT

import type { ResponseOption } from "../messages/types";

/**
 * Parse response options from message content.
 * 
 * Supports multiple formats:
 * 1. JSON block: ```json\n{"responseOptions": [...]}\n```
 * 2. Markdown list with bullet points (extracts just the option text, not questions)
 * 3. Structured text format
 * 
 * This allows the AI to include response options in its message content,
 * which will be automatically extracted and displayed as clickable buttons.
 */
export function parseResponseOptionsFromContent(content: string): ResponseOption[] {
  if (!content) return [];

  // Try to extract JSON block first
  const jsonBlockRegex = /```json\s*\{[^`]*"responseOptions"[^`]*\}\s*```/s;
  const jsonMatch = content.match(jsonBlockRegex);
  if (jsonMatch) {
    try {
      const jsonStr = jsonMatch[0].replace(/```json\s*|\s*```/g, "");
      const parsed = JSON.parse(jsonStr);
      if (parsed.responseOptions && Array.isArray(parsed.responseOptions)) {
        return parsed.responseOptions.map((opt: any) => ({
          text: opt.text || opt.label || String(opt),
          value: opt.value || opt.text || opt.label || String(opt),
          description: opt.description,
        }));
      }
    } catch (e) {
      // Fall through to other parsing methods
    }
  }

  // Try to find inline JSON
  const inlineJsonRegex = /\{"responseOptions":\s*\[[^\]]+\]\}/;
  const inlineMatch = content.match(inlineJsonRegex);
  if (inlineMatch) {
    try {
      const parsed = JSON.parse(inlineMatch[0]);
      if (parsed.responseOptions && Array.isArray(parsed.responseOptions)) {
        return parsed.responseOptions.map((opt: any) => ({
          text: opt.text || opt.label || String(opt),
          value: opt.value || opt.text || opt.label || String(opt),
          description: opt.description,
        }));
      }
    } catch (e) {
      // Fall through
    }
  }

  // Parse markdown list format - extract bullet points from numbered questions
  // This handles cases like:
  // 1. Question text
  //    * Option 1
  //    * Option 2
  // 2. Another question
  //    * Option A
  //    * Option B
  
  // First, try to find bullet points under numbered questions
  const numberedQuestionWithBulletsRegex = /\d+\.\s+\*\*[^*]+\*\*[^\n]*\n((?:\s*[-*•]\s+[^\n]+\n?)+)/g;
  const questionMatches = Array.from(content.matchAll(numberedQuestionWithBulletsRegex));
  
  if (questionMatches.length > 0) {
    const allOptions: ResponseOption[] = [];
    
    for (const match of questionMatches) {
      const bulletSection = match[1];
      // Extract all bullet points from this section
      const bulletRegex = /[-*•]\s+(.+?)(?:\n|$)/g;
      const bullets = Array.from(bulletSection.matchAll(bulletRegex));
      
      for (const bullet of bullets) {
        const optionText = bullet[1]?.trim();
        if (optionText && optionText.length > 0 && optionText.length < 100) {
          // Clean up markdown formatting
          const cleanText = optionText
            .replace(/\*\*/g, '') // Remove bold
            .replace(/\*/g, '') // Remove italic
            .replace(/`/g, '') // Remove code
            .trim();
          
          if (cleanText.length > 0) {
            allOptions.push({
              text: cleanText,
              value: cleanText,
            });
          }
        }
      }
    }
    
    if (allOptions.length > 0) {
      return allOptions;
    }
  }

  // Fallback: Try to parse simple markdown list format
  // Matches patterns like:
  // - Option 1
  // - Option 2
  // or
  // * Option 1
  // * Option 2
  const listItemRegex = /^[-*•]\s+(.+)$/gm;
  const listMatches = Array.from(content.matchAll(listItemRegex));
  if (listMatches.length >= 2) {
    // Filter out very long items (likely questions, not options)
    const options = listMatches
      .map((match) => {
        const text = match[1]?.trim() || "";
        // Clean up markdown
        const cleanText = text
          .replace(/\*\*/g, '')
          .replace(/\*/g, '')
          .replace(/`/g, '')
          .trim();
        return cleanText;
      })
      .filter((text) => text.length > 0 && text.length < 80) // Max 80 chars for button text
      .map((text) => ({
        text,
        value: text,
      }));
    
    if (options.length >= 2) {
      return options;
    }
  }

  return [];
}

