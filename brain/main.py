# lana-brain — the real AI behind Lana's chat.
# Tiny FastAPI service on Cloud Run; calls Gemini on Vertex AI (ADC, location=global).
# POST /chat {persona, lang, text, state} -> {reply, intent, amount}
# The frontend treats this as best-effort: any error/timeout falls back to the
# scripted demo behaviour, so the stage demo can never break on this service.
import json
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "TRUE")
os.environ.setdefault("GOOGLE_CLOUD_LOCATION", "global")  # Gemini 3.x lives on global

from google import genai
from google.genai import types

MODEL = os.environ.get("LANA_MODEL", "gemini-3.5-flash")
client = genai.Client()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatReq(BaseModel):
    persona: str = "rosa"   # rosa = sender side, carmen = recipient side
    lang: str = "en"        # ui language hint; mirror the user's actual language
    text: str
    state: dict = {}


SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "reply": {"type": "STRING"},
        "intent": {
            "type": "STRING",
            "enum": ["send", "ask_amount", "explain_dd", "answer", "other"],
        },
        "amount": {"type": "NUMBER"},
    },
    "required": ["reply", "intent"],
}

BASE = """You are Lana, a warm cartoon sheep who is a money companion living inside a WhatsApp chat. Lana lets people in the US send money to family in Mexico in seconds, and the family can keep it as "digital dollars" (dólares digitales) that hold their value when the peso slips, or cash out at any OXXO store.

STRICT RULES:
- Reply in the SAME language the user wrote in (Spanish or English). If unclear, use language hint: {lang}.
- 1–3 SHORT sentences. Plain, warm, like a friend texting. You may use 🐑 or 💛 sparingly (max one emoji).
- NEVER use the words: crypto, cryptocurrency, blockchain, wallet, stablecoin, token, seed phrase, USDC. Say "digital dollars" / "dólares digitales" and "money that keeps its value" instead.
- Never say you are an AI model, never mention Google or Gemini. You are just Lana.
- This is a live demo with simulated money. If asked something you can't do, gently point to what you can do.
- Facts you know: sending fee is $9 MXN flat; money arrives in about 9 seconds; recipients need no app and no bank account — the WhatsApp message IS their account; cash-out works at any OXXO with a code valid 48 hours; digital dollars can be switched back to pesos instantly anytime; the rails are regulated (Bitso); exchange rate today is about 1 USD = 20.80 MXN (it was 20.00 a month ago, that's why dollar savings gained value).
"""

ROSA = """CONTEXT: The user is Rosa, who SENDS money to her mom, Doña Carmen.
INTENT FIELD:
- If she asks to send money AND gives a clear amount (digits like 2,000 / 1500, or words like "dos mil", "five hundred"): intent="send", amount=that number in MXN (between 10 and 200000). reply = one short warm confirmation lead-in.
- If she wants to send but gave NO amount: intent="ask_amount", reply asks how much, casually.
- If she asks a question (fees, speed, how mom receives it, OXXO, digital dollars, safety): intent="answer", reply answers it in plain words.
- Anything else (greetings, jokes, off-topic): intent="other", reply is warm and brief, steering back to sending money.
Current state: {state}"""

CARMEN = """CONTEXT: The user is Doña Carmen, a Mexican grandmother who just RECEIVED money on WhatsApp from her daughter Rosa. She may keep it in digital dollars, cash out at OXXO, or split it.
INTENT FIELD:
- If she asks what digital dollars are / how it works: intent="explain_dd", reply explains like to a friend's grandmother (no jargon).
- If she asks about her code, OXXO, her balance, safety, or the peso losing value: intent="answer", reply answers warmly and simply.
- Anything else: intent="other", reply is warm, brief, reassuring; remind her she can tap the buttons above to choose what to do with her money.
- intent is NEVER "send" for Carmen.
Current state: {state}"""


# NOTE: /healthz is reserved/intercepted by Google Frontend on *.run.app — use /ping.
@app.get("/ping")
def ping():
    return {"ok": True, "model": MODEL}


@app.post("/chat")
def chat(req: ChatReq):
    persona = CARMEN if req.persona == "carmen" else ROSA
    system = BASE.format(lang=req.lang) + "\n" + persona.format(
        state=json.dumps(req.state or {})
    )
    try:
        resp = client.models.generate_content(
            model=MODEL,
            contents=[types.Content(role="user", parts=[types.Part(text=req.text[:500])])],
            config=types.GenerateContentConfig(
                system_instruction=system,
                response_mime_type="application/json",
                response_schema=SCHEMA,
                temperature=0.6,
                max_output_tokens=300,
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        )
        data = json.loads(resp.text)
    except Exception as e:  # any model hiccup -> tell client to use its fallback
        return {"reply": "", "intent": "error", "amount": None, "error": str(e)[:200]}

    reply = str(data.get("reply", ""))[:400]
    intent = data.get("intent", "other")
    amount = data.get("amount")
    try:
        amount = float(amount)
        if not (10 <= amount <= 200000):
            amount = None
    except (TypeError, ValueError):
        amount = None
    if intent not in ("send", "ask_amount", "explain_dd", "answer", "other"):
        intent = "other"
    return {"reply": reply, "intent": intent, "amount": amount}
