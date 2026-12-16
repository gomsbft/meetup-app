"use client";

import { useState, type FormEvent } from "react";

type Meetup = {
  id: string;
  title: string;
  category: string;
  schedule: string;
  place: string;
  description: string;
  supplies: string[];
};

const meetups: Meetup[] = [
  {
    id: "meetup-1",
    title: "주말 러닝 모임",
    category: "운동",
    schedule: "토요일 09:00",
    place: "시민공원 정문",
    description: "함께 30분 동안 가볍게 달리는 모임",
    supplies: ["운동화", "물"],
  },
  {
    id: "meetup-2",
    title: "웹 개발 스터디",
    category: "스터디",
    schedule: "일요일 14:00",
    place: "학습실 201호",
    description: "공부한 내용을 공유하고 함께 실습하는 모임",
    supplies: ["노트북", "충전기"],
  },
  {
    id: "meetup-3",
    title: "책 읽는 저녁",
    category: "취미",
    schedule: "금요일 19:00",
    place: "작은도서관",
    description: "읽고 있는 책을 소개하고 이야기하는 모임",
    supplies: ["읽고 있는 책"],
  },
];

const categories = ["전체", "운동", "스터디", "취미"];

// 공백을 모두 지우고 소문자로 바꿔서 비교한다. ("웹개발" → "웹 개발 스터디" 일치)
function normalize(text: string) {
  return text.replace(/\s+/g, "").toLowerCase();
}

// 원본 meetups는 건드리지 않고, 조건에 맞는 모임만 새 배열로 돌려준다.
function filterMeetups(category: string, searchTerm: string) {
  return meetups.filter(
    (meetup) =>
      (category === "전체" || meetup.category === category) &&
      normalize(meetup.title).includes(searchTerm),
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [category, setCategory] = useState("전체");
  const [query, setQuery] = useState(""); // 검색창에 입력 중인 글자
  const [searchTerm, setSearchTerm] = useState(""); // search 버튼으로 적용된 검색어
  const selected = meetups.find((meetup) => meetup.id === selectedId) ?? null;
  const filteredMeetups = filterMeetups(category, searchTerm);

  // 열려 있는 상세 모임이 새 목록에서 보이지 않으면 상세를 닫는다.
  function closeDetailIfHidden(nextList: Meetup[]) {
    if (selectedId && !nextList.some((meetup) => meetup.id === selectedId)) {
      setSelectedId(null);
    }
  }

  function selectCategory(next: string) {
    setCategory(next);
    closeDetailIfHidden(filterMeetups(next, searchTerm));
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextTerm = normalize(query);
    setSearchTerm(nextTerm);
    closeDetailIfHidden(filterMeetups(category, nextTerm));
  }

  return (
    <div className="page">
      <header className="site-header">
        <h1 className="logo">모임한칸</h1>
        <p className="tagline">가볍게 참여하는 동네 소모임</p>
      </header>

      <main className="content">
        <section aria-labelledby="list-title">
          <h2 id="list-title" className="section-title">
            모임 목록
          </h2>
          <div className="filter" role="group" aria-label="모임 분류">
            {categories.map((item) => {
              const isActive = item === category;
              return (
                <button
                  key={item}
                  type="button"
                  className={
                    isActive ? "filter-button filter-button--active" : "filter-button"
                  }
                  onClick={() => selectCategory(item)}
                  aria-pressed={isActive}
                >
                  {item}
                </button>
              );
            })}
          </div>
          {filteredMeetups.length === 0 ? (
            <p className="empty-result">검색 결과가 없습니다.</p>
          ) : (
            <ul className="card-list">
              {filteredMeetups.map((meetup) => {
                const isSelected = meetup.id === selectedId;
                return (
                  <li
                    key={meetup.id}
                    className={isSelected ? "card card--selected" : "card"}
                  >
                    <span className="badge">{meetup.category}</span>
                    <h3 className="card-title">{meetup.title}</h3>
                    <p className="card-meta">{meetup.schedule}</p>
                    <button
                      type="button"
                      className="button"
                      onClick={() =>
                        setSelectedId(isSelected ? null : meetup.id)
                      }
                      aria-pressed={isSelected}
                    >
                      상세 보기
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {searchTerm !== "" && (
            <p className="result-count" aria-live="polite">
              검색 결과 {filteredMeetups.length}개
            </p>
          )}
          <form className="search" role="search" onSubmit={handleSearch}>
            <input
              type="search"
              className="search-input"
              placeholder="모임 제목 검색"
              aria-label="모임 제목 검색"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" className="button search-button">
              search
            </button>
          </form>
        </section>

        <section className="detail" aria-live="polite">
          {selected ? (
            <article className="detail-card">
              <span className="badge">{selected.category}</span>
              <h2 className="detail-title">{selected.title}</h2>
              <dl className="detail-info">
                <div>
                  <dt>일시</dt>
                  <dd>{selected.schedule}</dd>
                </div>
                <div>
                  <dt>장소</dt>
                  <dd>{selected.place}</dd>
                </div>
                <div>
                  <dt>소개</dt>
                  <dd>{selected.description}</dd>
                </div>
                <div>
                  <dt>준비물</dt>
                  <dd>{selected.supplies.join(", ")}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="button button--secondary"
                onClick={() => setSelectedId(null)}
              >
                상세 닫기
              </button>
            </article>
          ) : (
            <p className="detail-empty">
              모임 카드의 상세 보기 버튼을 누르면 자세한 정보가 여기에
              나타납니다.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
