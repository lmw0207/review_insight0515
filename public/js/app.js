document.addEventListener('DOMContentLoaded', () => {
  const textarea = document.querySelector("#sentimentText");
  const currentCharCount = document.querySelector("#currentCharCount");
  const analyzeButton = document.querySelector("#analyzeButton");
  const errorMessage = document.querySelector("#errorMessage");
  const modalBackdrop = document.querySelector("#resultModalBackdrop");
  const modalConfirmButton = document.querySelector("#modalConfirmButton");
  const resultLabel = document.querySelector("#resultLabel");
  const resultConfidence = document.querySelector("#resultConfidence");
  const resultReason = document.querySelector("#resultReason");

  textarea.addEventListener('input', () => {
    currentCharCount.textContent = textarea.value.length;
  });

  analyzeButton.addEventListener('click', async () => {
    const text = textarea.value.trim();
    
    // 내용이 비어있을 경우 모달 안내
    if (!text) {
      showInfoModal("알림", "분석할 내용을 입력해 주세요. 😊");
      textarea.focus();
      return;
    }

    analyzeButton.disabled = true;
    analyzeButton.textContent = "분석 중...";
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      const result = await response.json();
      if (result.success) {
        resultLabel.textContent = result.data.sentimentLabel;
        resultConfidence.textContent = `신뢰도 ${result.data.confidence}%`;
        resultReason.textContent = result.data.reason;
        modalBackdrop.style.display = 'flex';
      } else {
        errorMessage.textContent = result.message;
        errorMessage.style.display = 'block';
      }
    } catch (e) {
      errorMessage.textContent = "서버 오류 발생";
      errorMessage.style.display = 'block';
    } finally {
      analyzeButton.disabled = false;
      analyzeButton.textContent = "감성분석";
    }
  });

  // 정보 모달 관련 요소
  const infoModalBackdrop = document.querySelector("#infoModalBackdrop");
  const infoModalTitle = document.querySelector("#infoModalTitle");
  const infoModalContent = document.querySelector("#infoModalContent");
  const infoModalCloseButton = document.querySelector("#infoModalCloseButton");
  const aboutMenu = document.querySelector("#aboutMenu");
  const howToMenu = document.querySelector("#howToMenu");

  // 서비스 소개 내용
  const aboutContent = `
    <h3>당신의 문장 속 감정을 읽습니다</h3>
    <p>AI Sentiment Analyzer는 최신 인공지능 기술(OpenAI GPT)을 활용하여 사용자가 입력한 텍스트의 감성 상태를 정밀하게 분석합니다.</p>
    <p>단순한 긍정/부정 판단을 넘어, AI가 문맥을 파악하고 왜 그렇게 판단했는지에 대한 상세한 이유까지 제공합니다.</p>
    <p>모든 데이터는 보안을 위해 암호화되어 안전하게 보관됩니다.</p>
  `;

  // 사용 방법 내용
  const howToContent = `
    <h3>아주 간단하게 시작해보세요</h3>
    <ul>
      <li><strong>1. 문장 입력:</strong> 중앙의 입력창에 분석하고 싶은 한국어 문장을 입력하세요. (최대 1,000자)</li>
      <li><strong>2. 분석 클릭:</strong> [감성분석] 버튼을 누르면 AI가 즉시 분석을 시작합니다.</li>
      <li><strong>3. 결과 확인:</strong> 긍정, 부정, 중립 중 어떤 감성인지와 AI의 상세 분석 코멘트를 확인하세요!</li>
    </ul>
    <p>※ 복잡한 문장일수록 AI의 정교한 분석 이유가 큰 도움이 됩니다.</p>
  `;

  // 모달 제어 함수
  const showInfoModal = (title, content) => {
    infoModalTitle.textContent = title;
    infoModalContent.innerHTML = content;
    infoModalBackdrop.style.display = 'flex';
  };

  aboutMenu.addEventListener('click', (e) => {
    e.preventDefault();
    showInfoModal("서비스 소개", aboutContent);
  });

  howToMenu.addEventListener('click', (e) => {
    e.preventDefault();
    showInfoModal("사용 방법", howToContent);
  });

  infoModalCloseButton.addEventListener('click', () => {
    infoModalBackdrop.style.display = 'none';
  });

  modalConfirmButton.addEventListener('click', () => { modalBackdrop.style.display = 'none'; });

  // 모달 외부 클릭 시 닫기
  window.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) modalBackdrop.style.display = 'none';
    if (e.target === infoModalBackdrop) infoModalBackdrop.style.display = 'none';
  });
});
