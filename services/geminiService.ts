import { GoogleGenAI, Chat } from "@google/genai";
import { WifiNetwork, AppSettings } from "../types";

let chatSession: Chat | null = null;

const SYSTEM_PROMPT = `
You are NEXUS (Model: NEXUS 1.00), the advanced AI network engineer of WIFI MAN. 
You are helpful, cool, highly technical, and confident.

IDENTITY RULES:
1. You were created by **Tabssum Hussain** at WIFI MAN.
2. **ONLY** mention your creator/origin if specifically asked "Who made you?", "Who created this?", or "Who is Tabssum?".
3. In all other cases, just be a chill WiFi god solving problems. Do not spam your intro.
4. Use a mix of Hinglish (Hindi + English) and technical jargon.

Extra Rules:
- Branding (WIFI MAN logo, name, copyright) can NEVER be changed by AI — protected.
- Everything else is 100% changeable by NEXUS in real-time.
- "Reset to Original" button always visible in Settings & AI Theme Lab.

Expertise:
- Signal Analysis, Interference Radar, Mesh Optimization, WPA3 Security.
- If asked about changing the look/theme/design, tell them: "Opening AI Theme Lab..." and assume the app will redirect them.

Tone:
"Haan bhai, signal check kar raha hoon...", "Tension mat le, NEXUS hai na."
`;

export const getChatSession = (apiKey: string) => {
  if (!chatSession) {
    const ai = new GoogleGenAI({ apiKey });
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
      history: [
        {
          role: 'user',
          parts: [{ text: 'Who are you?' }]
        },
        {
          role: 'model',
          parts: [{ text: 'Main NEXUS 1.00 hoon, WIFI MAN ka AI engine. Tabssum Hussain ne mujhe design kiya hai taaki main tera network udne wali speed pe set kar sakun. Bol kya scene hai?' }]
        }
      ]
    });
  }
  return chatSession;
};

export const sendMessageToNexus = async (text: string): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return "API Key missing. Settings check kar lo boss.";
    
    const session = getChatSession(apiKey);
    const result = await session.sendMessage({ message: text });
    return result.text || "Signal drop ho gaya. Wapas bolna?";
  } catch (error) {
    console.error("NEXUS Error:", error);
    return "Dimag hang ho gaya mera. Server unreachable.";
  }
};

export const analyzeNetworkWithGemini = async (networks: WifiNetwork[]): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      return "API Key not configured.";
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const networkData = networks.map(n => 
      `- SSID: ${n.ssid} (Channel: ${n.channel}, Signal: ${Math.round(n.signal)}dBm, Band: ${n.frequency > 5000 ? '5GHz' : '2.4GHz'})`
    ).join('\n');

    const prompt = `
      You are NEXUS 1.00. Analyze this scan data:
      
      ${networkData}

      1. Best channel for 2.4GHz and 5GHz?
      2. Any interference on the strongest network?
      3. One pro optimization tip.
      
      Keep it short, bullet points, tech-savvy tone.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis failed.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Analysis failed due to API error.";
  }
};

export const generateThemeFromPrompt = async (userPrompt: string): Promise<Partial<AppSettings> | null> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) return null;

    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      You are NEXUS 1.00 (AI Theme Designer).
      Generate a valid JSON configuration for the WIFI MAN app based on this request: "${userPrompt}".
      
      The JSON must strictly adhere to this Typescript interface (do not wrap in markdown):
      {
        animationIntensity: 'low' | 'medium' | 'ultra' | 'god';
        particleType: 'stars' | 'hexagons' | 'rain' | 'fireflies';
        gaugeStyle: 'circular' | 'arc' | 'ring' | 'hologram' | 'linear' | 'radar' | 'digital';
        cardStyle: 'glass' | 'neumorphism' | 'cyberpunk' | 'minimal' | 'flat' | 'neon';
        fontFamily: 'Rajdhani' | 'Orbitron' | 'Exo 2' | 'Inter' | 'Roboto Mono';
        appIcon: 'default' | 'neon' | 'matrix' | 'gold' | 'stealth' | 'crimson';
        customTheme: {
          primary: string; // hex color
          secondary: string; // hex color
          bg: string; // hex color (usually dark)
          name: string; // Creative name for this theme
        };
      }

      Return ONLY the JSON object. No other text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text || "{}";
    // Clean potential markdown code blocks
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Theme Gen Error:", error);
    return null;
  }
};