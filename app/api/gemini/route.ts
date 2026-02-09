
import { genAI } from '@/lib/gemini';
import { NextRequest, NextResponse } from 'next/server';
import { DynamicComponentSchema, DynamicResponseSchema, DynamicResponse } from '@/lib/schemas';
import { z } from 'zod';


async function getWeather(location: string) {
  const conditions = ['Sunny', 'Cloudy', 'Rainy', 'Windy'];
  const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
  const randomTemp = Math.floor(Math.random() * (30 - 10) + 10);
  return { location, temperature: randomTemp, condition: randomCondition, humidity: 60 };
}



async function generateUiComponentsWithRetry(
  model: any,
  initialPrompt: string,
  deepThinking: boolean,
  image: string | null,
  temperature: number, 
  retryCount = 0
): Promise<DynamicResponse> {
  const MAX_RETRIES = 2;
  const chat = model.startChat({
    history: [],
    generationConfig: { temperature: temperature }
  });

  let currentPromptContent: any[] = [{ text: initialPrompt }];
  if (image) {
    const base64Data = image.split(',')[1];
    const mimeType = image.split(',')[0].split(':')[1].split(';')[0];
    currentPromptContent.push({ inlineData: { mimeType: mimeType, data: base64Data } });
  }

  for (let i = 0; i < MAX_RETRIES + 1; i++) { 
    try {
      const result = await chat.sendMessage(currentPromptContent);
      const response = result.response;
      const responseText = response.text();
      console.log('Raw model response text:', responseText);
      const cleanedResponseText = responseText.replace(/```json\n?|\n?```/g, '');
      console.log('Cleaned response text:', cleanedResponseText);
      const parsedResponse = JSON.parse(cleanedResponseText);
      console.log('Parsed JSON response:', parsedResponse);
      const validatedResponse = DynamicResponseSchema.parse(parsedResponse);
      return validatedResponse;
    } catch (error) {
      console.error(`Attempt ${i + 1} failed:`, error);
      let errorMessage = String(error);
      if (error instanceof z.ZodError) {
        errorMessage = `Validation Error: ${JSON.stringify((error as any).errors)}`;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      if (i < MAX_RETRIES) {
        const correctionPrompt = `The previous response was invalid JSON or schema did not match. Error details: ${errorMessage}. Please provide a valid JSON object strictly adhering to the schema.`;
        currentPromptContent = [{ text: correctionPrompt }];
        continue;
      } else {
        throw new Error(`Failed to generate valid UI components after ${MAX_RETRIES} retries. Details: ${errorMessage}`);
      }
    }
  }
  throw new Error("Maximum retries reached without generating valid UI.");
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, history, deepThinking, image, persona, temperature = 0.7 } = await req.json();

    if (!prompt && !image) return NextResponse.json({ error: 'Prompt or image is required' }, { status: 400 });

    let fullPrompt = "Context from previous interactions:\n";
    if (history && Array.isArray(history)) {
      history.forEach((msg: { role: string; content: string }) => {
        fullPrompt += `${msg.role}: ${msg.content}\n`;
      });
    }
    
    if (deepThinking) fullPrompt += "\n[SYSTEM NOTE: DEEP THINKING MODE ENABLED.]\n";

    fullPrompt += `\nCurrent User Command: ${prompt || "Analyze this image and generate a relevant UI."}`;

        const systemInstruction = 
        `You are a UI generation engine. All generated layouts must be full-width. ` +
        `Use \`w-full\` for all top-level containers. Do not use \`max-w-\` constraints smaller than \`max-w-6xl\` ` +
        `unless a mobile-specific view is requested. Ensure the \`layoutClassName\` property is either empty or set to \`w-full\`. ` +
        `Design for a high-resolution desktop dashboard. Return a JSON object with "components", "backgroundUrl", "layoutClassName".\n` +
        `AVAILABLE COMPONENTS:\n` +
        `- Card: {type:"Card", id, title, content, description?, footer?, ariaLabel?}
    ` + 
        `- Table: {type:"Table", id, headers, rows, title?, description?, ariaLabel?}
    ` + 
        `- InputForm: {type:"InputForm", id, title, fields:[{id, label, type, placeholder?, defaultValue?, options? (for select)}], submitButtonText?, description?, ariaLabel?}
    ` + 
        `- Chart: {type:"Chart", id, title, chartType:"line"|"bar", data:[{}], dataKey, valueKey, description?, ariaLabel?}
    ` + 
        `- Map: {type:"Map", id, title, center:[lat,lng], zoom, markers:[{position, popupText}], description?, ariaLabel?}
    ` + 
        `- FetchData: {type:"FetchData", id, functionName:"get_weather"|"get_stock_price", args:{}, description?, ariaLabel?}
    ` + 
        `- KanbanBoard: {type:"KanbanBoard", id, title, columns:[{id, title, tasks:[{id, title, description?, assignee?}]}], description?, ariaLabel?}
    ` + 
        `- Calendar: {type:"Calendar", id, title, events:[{id, title, start, end, description?}], description?, ariaLabel?}
    ` + 
        `- RichTextEditor: {type:"RichTextEditor", id, title, content, description?, ariaLabel?}
    
    ` + 
        `Persona: ${persona || 'Default'}
    ` + 
        `Ensure strict JSON. No markdown.
         For 'InputForm', allowed 'type' values are: text, number, email, password, textarea, select, checkbox, date.
         For 'Card', 'content' must be a simple string.`;    // Initialize model with system instruction
    const model = genAI.getGenerativeModel({ 
      model: 'models/gemini-2.5-flash',
      systemInstruction: systemInstruction
    });

    const { components, backgroundUrl, layoutClassName } = await generateUiComponentsWithRetry(
      model, fullPrompt, deepThinking, image, temperature
    );

    return NextResponse.json({ components, backgroundUrl, layoutClassName, systemInstruction, fullPrompt });
  } catch (error) {
    console.error('Error in Gemini API route:', error);
    return NextResponse.json({ 
      error: 'Failed to generate UI components', 
      details: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}
