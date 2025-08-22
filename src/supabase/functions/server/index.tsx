import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'jsr:@supabase/supabase-js@2'
import * as kv from './kv_store.tsx'

const app = new Hono()

// Middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['*'],
}))
app.use('*', logger(console.log))

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Helper function to get user from access token
async function getUserFromToken(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) return null;
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) return null;
  
  return user;
}

// User registration
app.post('/make-server-115c2a4b/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json()
    
    if (!email || !password || !name) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    })

    if (error) {
      console.log('Signup error:', error)
      return c.json({ error: error.message }, 400)
    }

    // Initialize user data in KV store
    const userId = data.user.id
    await kv.set(`user:${userId}:profile`, {
      name,
      email,
      createdAt: new Date().toISOString(),
      totalDiaries: 0,
      vocabularyCount: 0
    })

    return c.json({ user: data.user }, 201)
  } catch (error) {
    console.log('Signup error during main registration flow:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// Get user profile
app.get('/make-server-115c2a4b/profile', async (c) => {
  try {
    const user = await getUserFromToken(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const profile = await kv.get(`user:${user.id}:profile`);
    return c.json({ profile });
  } catch (error) {
    console.log('Profile fetch error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Save diary entry
app.post('/make-server-115c2a4b/diary', async (c) => {
  try {
    const user = await getUserFromToken(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { originalText, correctedText, corrections, date } = await c.req.json();
    
    if (!originalText || !date) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    const diaryId = `${user.id}:${date}`;
    const diaryEntry = {
      id: diaryId,
      userId: user.id,
      originalText,
      correctedText,
      corrections,
      date,
      createdAt: new Date().toISOString()
    };

    await kv.set(`diary:${diaryId}`, diaryEntry);
    
    // Update user stats
    const profile = await kv.get(`user:${user.id}:profile`);
    if (profile) {
      profile.totalDiaries = (profile.totalDiaries || 0) + 1;
      await kv.set(`user:${user.id}:profile`, profile);
    }

    return c.json({ diary: diaryEntry }, 201);
  } catch (error) {
    console.log('Diary save error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get user's diary entries
app.get('/make-server-115c2a4b/diaries', async (c) => {
  try {
    const user = await getUserFromToken(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const diaries = await kv.getByPrefix(`diary:${user.id}:`);
    return c.json({ diaries: diaries || [] });
  } catch (error) {
    console.log('Diaries fetch error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// AI correction endpoint
app.post('/make-server-115c2a4b/correct', async (c) => {
  try {
    const user = await getUserFromToken(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { text } = await c.req.json();
    
    if (!text) {
      return c.json({ error: 'Text is required' }, 400);
    }

    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) {
      return c.json({ error: 'OpenAI API key not configured' }, 500);
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an English teacher helping Korean students improve their English writing. 
            Analyze the given text and provide:
            1. A corrected version of the text
            2. A detailed list of corrections with explanations

            Respond in JSON format:
            {
              "correctedText": "corrected version here",
              "corrections": [
                {
                  "original": "original word/phrase",
                  "corrected": "corrected word/phrase", 
                  "reason": "explanation in Korean",
                  "type": "grammar|vocabulary|expression"
                }
              ]
            }`
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.log('OpenAI API error:', error);
      return c.json({ error: 'AI correction service unavailable' }, 503);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    try {
      const result = JSON.parse(content);
      return c.json(result);
    } catch (parseError) {
      console.log('JSON parse error:', parseError);
      return c.json({ error: 'Invalid AI response format' }, 500);
    }

  } catch (error) {
    console.log('AI correction error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Add word to vocabulary
app.post('/make-server-115c2a4b/vocabulary', async (c) => {
  try {
    const user = await getUserFromToken(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { word, meaning, example, type } = await c.req.json();
    
    if (!word || !meaning) {
      return c.json({ error: 'Word and meaning are required' }, 400);
    }

    const vocabularyId = `${user.id}:${word.toLowerCase()}`;
    const vocabularyEntry = {
      id: vocabularyId,
      userId: user.id,
      word,
      meaning,
      example: example || '',
      type: type || 'other',
      addedDate: new Date().toISOString(),
      reviewCount: 0
    };

    await kv.set(`vocabulary:${vocabularyId}`, vocabularyEntry);
    
    // Update user stats
    const profile = await kv.get(`user:${user.id}:profile`);
    if (profile) {
      profile.vocabularyCount = (profile.vocabularyCount || 0) + 1;
      await kv.set(`user:${user.id}:profile`, profile);
    }

    return c.json({ vocabulary: vocabularyEntry }, 201);
  } catch (error) {
    console.log('Vocabulary add error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get user's vocabulary
app.get('/make-server-115c2a4b/vocabulary', async (c) => {
  try {
    const user = await getUserFromToken(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const vocabulary = await kv.getByPrefix(`vocabulary:${user.id}:`);
    return c.json({ vocabulary: vocabulary || [] });
  } catch (error) {
    console.log('Vocabulary fetch error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Get today's topic suggestion
app.get('/make-server-115c2a4b/topic', async (c) => {
  try {
    const topics = [
      "오늘 날씨는 어땠나요? 날씨에 대한 생각을 영어로 적어보세요!",
      "오늘 가장 기억에 남는 순간은 무엇인가요?",
      "오늘 새로 배운 것이나 깨달은 점이 있다면 무엇인가요?",
      "오늘 만난 사람들과의 대화 중 인상깊었던 것은?",
      "오늘 먹은 음식 중 가장 맛있었던 것은 무엇인가요?",
      "오늘의 기분을 색깔로 표현한다면 어떤 색일까요?",
      "오늘 하루 중 가장 감사했던 순간은 언제였나요?",
      "내일 꼭 하고 싶은 일이 있다면 무엇인가요?"
    ];
    
    const randomTopic = topics[Math.floor(Math.random() * topics.length)];
    return c.json({ topic: randomTopic });
  } catch (error) {
    console.log('Topic fetch error:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

// Health check
app.get('/make-server-115c2a4b/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

Deno.serve(app.fetch);