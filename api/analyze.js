const { OpenAI } = require('openai');
const { supabase } = require('../lib/supabase');
const { encrypt } = require('../lib/encryption');
const path = require('path');

// 환경 변수 로드 (review_insight 폴더의 .env를 우선 참조하도록 설정 가능)
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// OpenAI 클라이언트 초기화
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * AI 감성 분석 및 결과 저장 API
 */
module.exports = async (req, res) => {
  // 1. 요청 검증
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'POST 요청만 허용됩니다.' });
  }

  const { text } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ success: false, message: '분석할 텍스트를 입력해주세요.' });
  }

  if (text.length > 1000) {
    return res.status(400).json({ success: false, message: '텍스트는 최대 1,000자까지 입력할 수 있습니다.' });
  }

  try {
    // 2. OpenAI API 호출 (감성 분석 수행)
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `당신은 한국어 텍스트의 감성을 분석하는 AI입니다. 
          입력 문장을 positive, negative, neutral 중 하나로 분류하세요. 
          반드시 JSON 형식으로만 응답하세요. 
          confidence는 0부터 100 사이의 정수입니다. 
          reason은 한국어 2~3문장으로 작성하세요.`
        },
        {
          role: "user",
          content: `다음 텍스트의 감성을 분석하세요.\n\n텍스트:\n${text}`
        }
      ],
      response_format: { type: "json_object" }
    });

    // AI 응답 데이터 파싱
    const aiData = JSON.parse(completion.choices[0].message.content);
    const { sentiment, confidence, reason } = aiData;

    // 감성 코드를 한글 라벨로 변환
    const sentimentLabelMap = {
      positive: "긍정",
      negative: "부정",
      neutral: "중립"
    };
    const sentimentLabel = sentimentLabelMap[sentiment] || "중립";

    // 3. 보안 암호화 적용 (사용자 규칙 제8항)
    let encryptedText = text;
    try {
      encryptedText = encrypt(text); // 원문을 암호화하여 DB 저장 준비
    } catch (e) {
      console.error('암호화 실패:', e.message);
    }

    // 4. Supabase 데이터베이스 저장
    try {
      const { error: dbError } = await supabase
        .from('sentiment_analyses')
        .insert([
          {
            input_text: encryptedText,
            sentiment: sentiment,
            sentiment_label: sentimentLabel,
            confidence: confidence,
            reason: reason
          }
        ]);

      if (dbError) throw dbError;
    } catch (dbError) {
      // 명세에 따라 DB 저장 실패는 서버 로그만 남기고 사용자 응답은 정상 진행
      console.error('Supabase 저장 실패 로그:', dbError.message);
    }

    // 5. 최종 결과 반환
    return res.status(200).json({
      success: true,
      data: {
        sentiment,
        sentimentLabel,
        confidence,
        reason
      }
    });

  } catch (error) {
    console.error('백엔드 처리 오류:', error);
    
    return res.status(500).json({
      success: false,
      message: '감성 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.'
    });
  }
};
