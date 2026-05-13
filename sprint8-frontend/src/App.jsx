// src/App.jsx React 스트리밍 채팅 UI
// 실행: npm run dev → http://localhost:5173
// 백엔드(http://localhost:3001)가 먼저 실행되어 있어야 한다.

import { useRef, useState } from "react";

function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    setOutput("");
    setLoading(true);

    // AbortController: 중지 버튼 연결
    abortRef.current = new AbortController();

    try {
      const res = await fetch("http://localhost:3001/api/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
        signal: abortRef.current.signal,
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const text = decoder.decode(value, { stream: true });
        const lines = text.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice("data: ".length); // replace 대신 slice — 접두사 정확 제거
          if (data === "[DONE]") break;

          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              // 함수형 업데이트: 클로저 문제 없이 토큰 누적
              setOutput((prev) => prev + parsed.content);
            }
          } catch {
            // JSON 파싱 실패 청크는 무시
          }
        }
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setOutput("오류가 발생했습니다: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const stopStream = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    // Ctrl+Enter 또는 Cmd+Enter로 전송
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <div style={{ padding: 24, maxWidth: 680, margin: "0 auto", fontFamily: "sans-serif" }}>
      <h2 style={{ marginBottom: 16 }}>스프린트8 — 스트리밍 채팅</h2>

      <textarea
        rows={3}
        style={{ width: "100%", padding: 8, fontSize: 14, boxSizing: "border-box" }}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="질문을 입력하세요... (Ctrl+Enter로 전송)"
        disabled={loading}
      />

      <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
        <button onClick={sendMessage} disabled={loading || !input.trim()} style={{ padding: "8px 20px" }}>
          {loading ? "응답 중..." : "전송"}
        </button>
        {loading && (
          <button onClick={stopStream} style={{ padding: "8px 20px" }}>
            중지
          </button>
        )}
      </div>

      {output && (
        <pre
          style={{
            marginTop: 16,
            whiteSpace: "pre-wrap",
            background: "#f5f5f5",
            padding: 16,
            borderRadius: 6,
            lineHeight: 1.6,
            fontSize: 14,
          }}
        >
          {output}
          {loading && <span style={{ animation: "blink 1s step-end infinite" }}>▌</span>}
        </pre>
      )}
    </div>
  );
}

export default App;
