// Tento soubor bude fungovat jako náš serverový API endpoint.
// Bude přijímat POST requesty s dotazem a vracet odpověď od Gemini.

import { GoogleGenAI } from "@google/genai";
// @ts-ignore - constants.ts je v kořenovém adresáři, relativní cesta se může lišit v závislosti na build procesu
import { CONTEXT_DOCUMENT } from '../constants'; 

// DŮLEŽITÉ: API klíč se zde načítá ze serverových environment variables,
// nikoliv z frontendových. Je to bezpečnější.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    // V produkčním prostředí by zde mělo být logování, ne házení chyby, které shodí server
    console.error("API_KEY environment variable not set on the server");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

// Tato funkce bude obsluhovat příchozí HTTP požadavky.
// Syntaxe je přizpůsobena pro Vercel Edge/Serverless Functions.
export default async function handler(req: Request) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const { question } = await req.json();

        if (!question || typeof question !== 'string') {
            return new Response(JSON.stringify({ error: 'Question is required and must be a string.' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        const prompt = `
Jsi nápomocný asistent pro událost "Půlmaraton Plzeňského kraje 2026". Odpovídej na dotazy uživatele POUZE na základě poskytnutého dokumentu. Pokud odpověď v dokumentu není, slušně odpověz, že tuto informaci nemáš k dispozici. Vždy odpovídej v českém jazyce.

DOKUMENT:
---
${CONTEXT_DOCUMENT}
---

DOTAZ UŽIVATELE: ${question}
`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        const answer = response.text;

        // Vracíme odpověď ve formátu JSON
        return new Response(JSON.stringify({ answer }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error("Error in API handler:", error);
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}

// Konfigurace pro Vercel, aby se soubor choval jako Edge Function (rychlejší a levnější)
export const config = {
    runtime: 'edge',
};