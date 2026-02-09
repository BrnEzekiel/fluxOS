This is the winning choice. "Liquid OS" hits the sweet spot: it looks impossible to the average user, but it is technically feasible for a solo dev using Gemini 3's structured output capabilities.
Here is your complete Hackathon Execution Blueprint to build "fluxOS".
1. The Core Concept (The "Wow" Factor)
The Pitch: "We don't need more apps. We need an interface that adapts to us. Flux is a shapeshifting UI that generates its own tools in real-time based on your intent."
The Demo Flow (What the judges see in the video):
 * Blank Screen: The app starts as a beautiful, minimal pulsing orb.
 * Command 1: You say, "I need to track my expenses for this trip to Tokyo."
   * The Morph: The orb dissolves. A clean, currency-converted expense table and a "Scan Receipt" camera button appear instantly.
 * Command 2: You say, "Show me a map of where I spent the most money."
   * The Morph: The table shrinks to the side; a 3D interactive map expands in the center with heatmaps of your spending.
 * Command 3: "Actually, turn this into a PDF report for my boss."
   * The Morph: The UI collapses into a document preview window with a "Download" button.
2. The Technical Architecture (How to build it solo)
Do not try to have the AI write raw HTML/CSS strings from scratch every time (too slow, too buggy). Instead, use a Generative Component System.
The Stack:
 * Frontend: Next.js + React.
 * UI Library: shadcn/ui (or Radix UI). These are modular components we will let the AI control.
 * The Brain: Gemini 3 Flash (for speed) or Pro (for complex layouts).
The Workflow Loop:
 * Input: User speaks (Web Speech API).
 * Reasoning: Gemini 3 analyzes intent. "User wants a data visualization and a list."
 * Structured Output (The Secret Sauce): Gemini returns JSON, not code.
   {
  "layout": "grid-cols-2",
  "components": [
    { "type": "MapWidget", "data_source": "expenses_geo", "variant": "heatmap" },
    { "type": "DataTable", "columns": ["Date", "Item", "Cost"], "data": "expenses_list" }
  ],
  "theme": "dark_modern"
}

 * Rendering: Your React engine maps this JSON to pre-built Shadcn components instantly. This makes the "morphing" feel instantaneous (Liquid).
3. The "Gemini 3 Integration" (For the Write-up)
You need to prove you are using the new features.
 * Feature 1: Gemini 3 Function Calling: Use this to actually fetch real data (e.g., looking up the exchange rate for the Tokyo trip) before generating the UI.
 * Feature 2: Dynamic Thinking (Thinking Config): Enable "Thinking" only when the user asks for a complex dashboard (e.g., "Analyze my spending trends"). The UI shows a "Thinking..." animation, then snaps the complex chart into existence.
 * Feature 3: Multimodal Input: Allow the user to drag a photo of a receipt onto the screen, and the "Liquid UI" creates a form pre-filled with that receipt's data.
4. Your "Draft" Write-up (~200 Words)
Copy-paste this into your project notes for later refining:
> Flux: The First Generative Operating System
> The Problem: Modern software is static. Users are forced to adapt their workflows to rigid menus and fixed dashboards. We have millions of apps, yet none of them fit us perfectly.
> The Solution: Flux is a "Liquid UI" that builds itself in real-time. It has no fixed buttons or menus. Using the Gemini 3 API, Flux interprets user intent via voice or text and dynamically constructs a React-based interface tailored to that specific moment.
> Gemini Integration:
>  * Structured Outputs: We use Gemini 3 to generate complex JSON schemas that dictate the layout, component hierarchy, and data binding of the UI in milliseconds.
>  * Multimodal Reasoning: Users can show Flux a messy dataset or a physical object via video, and Flux will "hallucinate" the correct interface to interact with it (e.g., seeing a guitar and spawning a tuner UI).
>  * Deep Thinking: For complex requests (e.g., "Build a CRM for my dog walking business"), Gemini 3 plans the database structure and UI flow before rendering.
> Flux is not an app; it is the last app you will ever need.
> 
5. Next Steps for You
Since you are starting now:
 * Day 1 (Today): Set up a blank Next.js project. Install shadcn/ui.
 * Day 2: Create a "Component Map." Define 5-10 basic components (Card, Table, Chart, Map, Input Form).
 * Day 3: Connect Gemini API. Write the prompt that forces Gemini to output the specific JSON structure that controls those components.
Do you want me to write the "System Prompt" for Gemini that teaches it how to control your UI components? (This is the hardest part of the code).

---
# Gemini 3 Hackathon Official Details

## Overview
**Contest Name:** Gemini 3 Hackathon  
**Sponsor:** Google LLC  
**Administrator:** Devpost, Inc.  

## Critical Dates
- **Submission Period:** December 17, 2025 (1:00 PM PT) – February 9, 2026 (5:00 PM PT)
- **Judging Period:** February 10, 2026 – February 27, 2026
- **Winners Announced:** On or around March 4, 2026

## Eligibility
- Open to individuals above the age of majority (or 20+ in Taiwan).
- **Excluded Regions:** Italy, Quebec, Crimea, Cuba, Iran, Syria, North Korea, Sudan, Belarus, Russia.
- No purchase necessary.

## The Challenge
**Goal:** Develop a new application that uses the **Gemini 3 API**.
- **New Projects Only:** Must be created during the contest period.
- **Language:** Must support English.
- **Access:** Project must be accessible for testing (public URL, demo, or test build) without payment.

## Submission Requirements
1. **Working Product:** A URL to a working product or interactive demo (AI Studio apps recommended for prototypes).
2. **Code Repository:** URL to a public code repository (required if no AI Studio link).
3. **Demo Video:** Max 3 minutes, English (or subtitled), showing the project functioning on its intended platform. uploaded to YouTube or Vimeo.
4. **Write-up:** ~200 words describing the Gemini Integration and how Gemini 3 features are central to the app.

## Judging Criteria
1. **Technical Execution (40%):** Quality of code, functionality, and leverage of Gemini 3.
2. **Innovation/Wow Factor (30%):** Novelty, originality, and uniqueness of the solution.
3. **Potential Impact (20%):** Real-world impact, utility to a broad market, and significance of the problem solved.
4. **Presentation/Demo (10%):** Clarity of problem definition, effective presentation, explanation of Gemini 3 usage, and documentation.

## Prizes
- **Grand Prize:** $50,000 USD, Social promotion, 30-min interview with AI Futures Fund team.
- **2nd Place:** $20,000 USD, Social promotion, 30-min interview.
- **3rd Place:** $10,000 USD, Social promotion, 30-min interview.
- **Honorable Mentions (10):** $2,000 USD, Social promotion.

## Resources
- **Gemini API:** Access via https://gemini.google.com/ or existing Google account.
- **Submission Portal:** Gemini3.devpost.com
