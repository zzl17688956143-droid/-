import React from 'react';
import { createRoot } from 'react-dom/client';
import './pku.css';

const articleUrl = 'https://mp.weixin.qq.com/s/fHxSn4FG1_98aCVyS-_cnA';

function PkuProjectPage() {
  return (
    <main className="pku-page">
      <header className="pku-nav">
        <a className="pku-brand" href="./#projects" aria-label="返回邹宗麟作品集">
          <span>Z</span>
          <strong>ZOU ZONGLIN / SELECTED WORK</strong>
        </a>
        <a className="pku-back" href="./#projects">返回作品集</a>
      </header>

      <section className="pku-hero">
        <div className="pku-hero-copy">
          <p className="pku-kicker">CCKS / PKU / 2026 · 《总在，未完》</p>
          <h1 aria-label="《总在，未完》">
            <span>总在，</span>
            <span>未完</span>
          </h1>
          <p className="pku-lead">
            为北京大学“中国电影知识体系与影人年谱长编数智工作坊”创作的 AI 宣传短片。
            它从一张残缺影人卡片出发，把“寻找证据”的过程变成一次进入档案世界的影像旅程。
          </p>
          <dl className="pku-credits">
            <div>
              <dt>PROJECT</dt>
              <dd>中国电影知识体系平台（CCKS）</dd>
            </div>
            <div>
              <dt>FORMAT</dt>
              <dd>AI 宣传短片 / 学术传播</dd>
            </div>
            <div>
              <dt>CREDIT</dt>
              <dd>宣传短片：张倩、邹宗麟</dd>
            </div>
          </dl>
        </div>

        <div className="pku-film-frame">
          <div className="pku-film-meta">
            <span>FULL FILM</span>
            <span>PLAY WITH SOUND</span>
          </div>
          <video className="pku-film" controls playsInline preload="metadata">
            <source src="/pku-ccks-zongzai-weizhi.mp4" type="video/mp4" />
            抱歉，你的浏览器暂时无法播放此视频。
          </video>
        </div>
      </section>

      <section className="pku-statement">
        <p className="pku-section-label">THE FILM'S QUESTION</p>
        <h2>当姓名、年份与经历都不完整，影像能不能替“缺失”打开一条靠近历史的路？</h2>
        <p>
          短片以纸偶进入档案世界为叙事线索：寻找散落的材料、把彼此印证的线索重新连起来。
          它借用 AI 的生成能力，但核心仍然是电影史研究里那种耐心的查找、比对与补全。
        </p>
      </section>

      <section className="pku-method">
        <div className="pku-method-intro">
          <p className="pku-section-label">MAKING NOTES</p>
          <h2>让技术为叙事服务，而不是把技术当成主角。</h2>
        </div>
        <div className="pku-method-list">
          <article>
            <span>01</span>
            <h3>从残缺史料切入</h3>
            <p>把一张无法完整归档的影人卡片，设定为整支片子的情绪起点和叙事问题。</p>
          </article>
          <article>
            <span>02</span>
            <h3>多轮 AI 镜头迭代</h3>
            <p>依据项目公开介绍，以首尾帧衔接、固定机位、动作拆分与多轮提示词调整控制画面连续性。</p>
          </article>
          <article>
            <span>03</span>
            <h3>回到学术传播现场</h3>
            <p>作品服务于 CCKS 的项目传播，让数据、档案与电影记忆以更容易被感知的方式进入公众视野。</p>
          </article>
        </div>
      </section>

      <section className="pku-source">
        <div>
          <p className="pku-section-label">PROJECT SOURCE</p>
          <h2>北京大学艺术学院 / CCKS</h2>
          <p>
            项目资料来自“北京大学‘中国电影知识体系与影人年谱长编数智工作坊’2026研究生暑期学校”官方回顾。
          </p>
        </div>
        <a className="pku-source-link" href={articleUrl} target="_blank" rel="noreferrer">
          阅读官方项目介绍
        </a>
      </section>

      <footer className="pku-footer">
        <span>© 2026 ZOU ZONGLIN</span>
        <a href="./#contact">合作联系</a>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<PkuProjectPage />);
