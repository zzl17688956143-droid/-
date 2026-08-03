import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import BorderGlow from './BorderGlow';
import Prism from './Prism';
import ProfileCard from './ProfileCard';
import './styles.css';

gsap.registerPlugin(ScrollTrigger);

const metrics = [
  { value: '40%', label: 'AI 视频流程提效', note: '脚本、分镜、画面、配音到剪辑的链路压缩' },
  { value: '8W+', label: '自营店铺 GMV', note: '从选品、投放到订单交付的完整操盘' },
  { value: '3500+', label: '真实订单处理', note: '在生意现场理解用户、利润和履约' },
  { value: '200+', label: '海外用户触点', note: '咨询、评论、舆情和内容反馈承接' },
];

const signalCards = [
  {
    title: 'AIGC 标的视频',
    label: 'AI 内容交付',
    text: '脚本 / 分镜 / 画面 / 配音 / 剪辑',
    className: 'signal-frame-1',
    videoSrc: '/aigc-workflow.mp4',
  },
  {
    title: '《AETOUS控制器》宣传片',
    label: '出海内容',
    text: 'Facebook / Instagram / YouTube',
    className: 'signal-frame-2',
    videoSrc: '/tapnow-orders.mp4',
  },
  {
    title: '线下传统拍摄',
    label: '',
    text: '现场拍摄 / 灯光 / 调度',
    className: 'signal-frame-3',
    videoSrc: '/bar-gmv.mp4',
  },
  {
    title: '《VENTUS ONE》越野摩托车宣传片',
    label: '履约现场',
    text: '订单 / 咨询 / 交付 / 售后',
    className: 'signal-frame-4',
    videoSrc: '/orders-3500.mp4',
  },
  {
    title: '招商银行《安全网点宣传片》',
    label: '',
    text: 'AI 工具重组视频生产',
    className: 'signal-frame-5',
    videoSrc: '/tapnow-workflow.mp4',
  },
  {
    title: 'Night Route Protocol',
    label: '',
    text: '纪律 / 抗压 / 稳定推进',
    className: 'signal-frame-7',
    videoSrc: '/execution-discipline.mp4',
  },
];

function PerformanceVideo({ src, label, className = '', poster, eager = false, rootMargin = '360px 0px' }) {
  const videoRef = useRef(null);
  const shouldLoadRef = useRef(eager);
  const visibleRef = useRef(eager);
  const [shouldLoad, setShouldLoad] = useState(eager);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const requestLoad = () => {
      if (shouldLoadRef.current) return;
      shouldLoadRef.current = true;
      setShouldLoad(true);
    };

    const playIfReady = () => {
      if (!shouldLoadRef.current || !visibleRef.current || document.hidden) return;
      video.play().catch(() => {});
    };

    const handleVisibility = () => {
      if (document.hidden) {
        video.pause();
      } else {
        playIfReady();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    if (eager || typeof IntersectionObserver === 'undefined') {
      visibleRef.current = true;
      requestLoad();
      playIfReady();

      return () => {
        document.removeEventListener('visibilitychange', handleVisibility);
        video.pause();
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible = Boolean(entry?.isIntersecting);
        visibleRef.current = isVisible;

        if (isVisible) {
          requestLoad();
          playIfReady();
        } else {
          video.pause();
        }
      },
      { rootMargin, threshold: 0.08 },
    );

    observer.observe(video);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      video.pause();
    };
  }, [eager, rootMargin]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;

    video.load();
    if (visibleRef.current && !document.hidden) video.play().catch(() => {});
  }, [shouldLoad]);

  return (
    <video
      ref={videoRef}
      className={className}
      autoPlay
      muted
      loop
      playsInline
      preload={eager ? 'metadata' : 'none'}
      poster={poster}
      aria-label={label}
    >
      {shouldLoad ? <source src={src} type="video/mp4" /> : null}
    </video>
  );
}

const experiences = [
  {
    period: '2024.12 - 2026.02',
    company: '深圳万途仕科技',
    role: '海外社媒运营',
    summary:
      '围绕越野电动摩托车，负责海外平台内容、产品宣传素材、达人合作、AI 视频尝试和品牌传播执行。',
  },
  {
    period: '2024.01 - 2025.06',
    company: '有木MOOM摆件艺术店',
    role: '淘宝自营电商操盘',
    summary:
      '从 0 到 1 运营淘宝店铺，覆盖选品、活动、付费流量、数据复盘、新品设计和用户沟通。',
  },
  {
    period: '2018.09-2020.09',
    company: '武警部队服役',
    role: '执行力与抗压训练',
    summary:
      '两年服役经历沉淀为纪律性、抗压、团队协作和高密度任务里的稳定执行。',
  },
];

const projects = [
  {
    title: 'CCKS AI 短片《总在，未完》',
    type: '北京大学 / AI 影像叙事',
    imageClass: 'project-pku',
    challenge: '把电影研究中一张残缺的影人卡片，转化成一段能够让观众理解“寻找、互证与记忆”的宣传短片。',
    action: '作为宣传短片联合制作成员，与张倩共同完成 AI 影像方向的创作与交付，作品以纸偶进入档案世界的叙事展开。',
    result: '作品在北京大学“中国电影知识体系与影人年谱长编数智工作坊”项目回顾中正式发布，并署名“宣传短片：张倩、邹宗麟”。',
    copy:
      '不是把“AI”放进学术项目里做装饰，而是用影像把残缺史料、电影记忆与数字技术之间的关系讲得更可感。',
    stats: ['北京大学 / CCKS', 'AI 宣传短片', '联合制作'],
    href: './pku.html',
  },
  {
    title: 'AIGC 商业视频工作流',
    type: 'AI 视频 / 商业交付',
    imageClass: 'project-ai',
    challenge: '客户需要短时间完成商业宣传片与安全宣传片方向的内容交付。',
    action: '负责脚本、分镜、AI 画面生成、配音节奏和剪辑整合，把分散工具串成可复用流程。',
    result: '形成从想法到成片的完整工作流，验证 30-60 秒商业视频的交付能力。',
    copy:
      '把脚本、分镜、AI 画面、配音和剪辑整合成一条可交付链路，不只停留在工具尝鲜。',
    stats: ['2-3 部 AI 视频', '30-60 秒交付', '商业验证'],
  },
  {
    title: '海外硬件产品内容增长',
    type: '海外社媒 / 产品叙事',
    imageClass: 'project-hardware',
    challenge: '越野电动摩托车的参数、场景和品牌卖点需要转译成海外用户能理解的内容。',
    action: '负责 Facebook、Instagram、YouTube 方向素材、短视频剪辑、达人沟通和产品表达。',
    result: '提升内容互动表现，沉淀面向海外硬件产品的卖点拆解和传播判断。',
    copy:
      '把越野电动摩托车的性能参数、场景卖点和品牌调性，转化为海外用户更容易理解的内容素材。',
    stats: ['海外主流社媒', '互动提升 15%', '200+ 沟通触点'],
  },
  {
    title: '自营电商增长复盘',
    type: '数据 / 运营 / 生意感',
    imageClass: 'project-data',
    challenge: '从 0 到 1 运营小店，需要同时处理选品、流量、用户咨询和订单交付。',
    action: '独立完成淘宝店铺运营、活动策划、付费流量测试、数据复盘和用户沟通。',
    result: '累计 8W+ 成交额、3500+ 订单，形成对真实小生意链路的体感。',
    copy:
      '通过店铺运营、产品优化、活动策划和付费流量测试，形成对小型商业系统的真实理解。',
    stats: ['成交额 8W+', '订单 3500+', '点击率 +140%'],
  },
];

const strengths = [
  {
    kicker: 'Tool to Workflow',
    title: '把 AI 工具放进真实内容链路',
    text: '判断 ChatGPT、TapNow、n8n、Midjourney 等工具分别适合放在脚本、分镜、素材、资讯抓取和剪辑协同的哪一环。',
  },
  {
    kicker: 'Product to Story',
    title: '把硬件产品讲成用户能懂的场景',
    text: '从越野电动摩托车的功率、续航、操控和探险场景里提炼卖点，转成海外用户能感知的内容表达。',
  },
  {
    kicker: 'Event to Signal',
    title: '有海外展会与品牌活动触点',
    text: '参与米兰国际车展线上预热与线下活动支持，理解展会现场、素材回传、实时发布和海外品牌传播之间的节奏。',
  },
  {
    kicker: 'Chaos to Delivery',
    title: '在多角色协同里推进交付',
    text: '能在产品、设计、销售、售后、达人、拍摄与外部资源之间对齐信息，把内容和商业项目往结果推。',
  },
];

const targetFit = [
  ['目标岗位', 'AI 硬件 / 出海传播 / 市场拓展 / 商务协同'],
  ['关键证据', '硬件产品海外传播 + 米兰国际车展活动支持'],
  ['切入方式', '内容、线索、素材、展会和项目协同'],
];

function App() {
  usePortfolioMotion();

  return (
    <main className="site-root">
      <OpeningAnimation />
      <Hero />
      <div className="portfolio-flow">
        <PortfolioPrismBackdrop />
        <SignalWall />
        <Profile />
        <Projects />
        <Strengths />
      </div>
      <Contact />
    </main>
  );
}

function OpeningAnimation() {
  return (
    <div className="opening-animation" aria-hidden="true">
      <div className="opening-panel opening-panel-top" />
      <div className="opening-panel opening-panel-bottom" />
      <div className="opening-core">
        <span className="opening-label">AI CONTENT OPS PORTFOLIO</span>
        <strong className="opening-mark">ZOU ZONGLIN</strong>
        <span className="opening-scan" />
      </div>
    </div>
  );
}

function usePortfolioMotion() {
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      document.documentElement.classList.add('motion-reduced');
      return () => document.documentElement.classList.remove('motion-reduced');
    }

    document.documentElement.classList.add('motion-booted');
    let openingReleaseTimer;

    const ctx = gsap.context(() => {
      const opening = document.querySelector('.opening-animation');
      const heroItems = [
        '.hero .eyebrow',
        '.hero h1',
        '.hero-role',
        '.hero-lower',
        '.hero-proof-strip',
      ];

      gsap.set('body', { overflow: 'hidden' });
      gsap.set('.nav', { autoAlpha: 0, y: -34, filter: 'blur(10px)' });
      gsap.set('.hero-video', {
        scale: 1.16,
        filter: 'contrast(1.35) saturate(0.72) brightness(0.45)',
      });
      gsap.set(heroItems, { autoAlpha: 0, y: 54, filter: 'blur(14px)' });
      gsap.set('.hero h1', {
        clipPath: 'inset(0 100% 0 0)',
        scaleX: 0.72,
        x: -80,
        transformOrigin: 'left center',
      });

      let openingReleased = false;
      const releaseOpening = () => {
        if (openingReleased) return;
        openingReleased = true;
        gsap.set('body', { overflow: '' });
        opening?.setAttribute('data-complete', 'true');
        gsap.set(opening, { autoAlpha: 0 });
        ScrollTrigger.refresh();
      };

      openingReleaseTimer = window.setTimeout(releaseOpening, 7000);

      const openingTl = gsap.timeline({
        defaults: { ease: 'power4.out' },
        onComplete: () => {
          window.clearTimeout(openingReleaseTimer);
          releaseOpening();
        },
      });

      openingTl
        .fromTo(
          '.opening-label',
          { autoAlpha: 0, y: 24, letterSpacing: '0.26em' },
          { autoAlpha: 1, y: 0, letterSpacing: '0.08em', duration: 0.82 },
        )
        .fromTo(
          '.opening-mark',
          { autoAlpha: 0, y: 60, scaleX: 1.48, filter: 'blur(16px)' },
          { autoAlpha: 1, y: 0, scaleX: 1, filter: 'blur(0px)', duration: 1.05, ease: 'expo.out' },
          '-=0.42',
        )
        .fromTo(
          '.opening-scan',
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.82, ease: 'expo.inOut' },
          '-=0.66',
        )
        .to('.opening-core', { autoAlpha: 0, y: -22, duration: 0.46, ease: 'power3.inOut' }, '+=0.16')
        .to('.opening-panel-top', { yPercent: -101, duration: 1.12, ease: 'expo.inOut' }, '<')
        .to('.opening-panel-bottom', { yPercent: 101, duration: 1.12, ease: 'expo.inOut' }, '<')
        .to('.hero-video', {
          scale: 1,
          filter: 'contrast(1.18) saturate(0.95) brightness(0.86)',
          duration: 1.55,
          ease: 'power3.out',
        }, '-=0.82')
        .to('.nav', { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.72 }, '-=1.04')
        .to('.hero .eyebrow', { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.72 }, '-=0.58')
        .to('.hero h1', {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scaleX: 1,
          clipPath: 'inset(0 0% 0 0)',
          filter: 'blur(0px)',
          duration: 1.12,
          ease: 'expo.out',
        }, '-=0.38')
        .to(['.hero-role', '.hero-lower', '.hero-proof-strip'], {
          autoAlpha: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.92,
          stagger: 0.12,
        }, '-=0.58')
        .to('.opening-animation', { autoAlpha: 0, duration: 0.34 }, '-=0.44');

      gsap.utils.toArray('.motion-chapter-title').forEach((title) => {
        gsap.fromTo(
          title,
          { autoAlpha: 0, xPercent: -18, y: 82, scaleX: 0.68, filter: 'blur(18px)' },
          {
            autoAlpha: 1,
            xPercent: 0,
            y: 0,
            scaleX: 1,
            filter: 'blur(0px)',
            duration: 1.15,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: title.closest('section'),
              start: 'top 76%',
              toggleActions: 'play none none none',
            },
          },
        );
      });

      gsap.utils.toArray('.signal-section, .profile-section, #projects, #strengths, .contact-section').forEach((section) => {
        const heading = section.querySelector('.section-heading, .profile-copy, .contact-inner, .signal-copy-panel');
        const cards = section.querySelectorAll('.metric-card, .timeline-item, .project-glow, .strength-fit-panel, .strength-card, .portrait-card');

        if (heading) {
          gsap.fromTo(
            heading,
            { autoAlpha: 0, y: 58, clipPath: 'inset(0 0 36% 0)', filter: 'blur(10px)' },
            {
              autoAlpha: 1,
              y: 0,
              clipPath: 'inset(0 0 0% 0)',
              filter: 'blur(0px)',
              duration: 1.02,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 72%',
                toggleActions: 'play none none none',
              },
            },
          );
        }

        if (cards.length) {
          gsap.fromTo(
            cards,
            {
              autoAlpha: 0,
              y: 78,
              scale: 0.92,
              filter: 'blur(10px)',
            },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
              duration: 1.05,
              ease: 'expo.out',
              stagger: { each: 0.1, from: 'start' },
              scrollTrigger: {
                trigger: section,
                start: 'top 68%',
                toggleActions: 'play none none none',
              },
            },
          );
        }
      });

      gsap.fromTo(
        '.signal-photo-card',
        { autoAlpha: 0, clipPath: 'polygon(4% 48%, 97% 44%, 100% 56%, 2% 60%)' },
        {
          autoAlpha: 1,
          clipPath: 'polygon(4% 7%, 97% 1%, 100% 86%, 2% 100%)',
          duration: 1.12,
          ease: 'expo.out',
          stagger: { each: 0.12, from: 'center' },
          scrollTrigger: {
            trigger: '.signal-stage',
            start: 'top 68%',
            toggleActions: 'play none none none',
          },
        },
      );

      gsap.utils.toArray('.signal-photo-card video').forEach((media) => {
        gsap.fromTo(
          media,
          { scale: 1.2, yPercent: -5 },
          {
            scale: 1.08,
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: media.closest('.signal-stage'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          },
        );
      });

      gsap.utils.toArray('.project-image').forEach((image) => {
        gsap.fromTo(
          image,
          { scale: 0.88, clipPath: 'inset(12% 0 12% 0)', filter: 'brightness(0.58) saturate(0.92)' },
          {
            scale: 1,
            clipPath: 'inset(0% 0 0% 0)',
            filter: 'brightness(1) saturate(1)',
            duration: 1.05,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: image,
              start: 'top 82%',
              toggleActions: 'play none none none',
            },
          },
        );
      });

      gsap.fromTo(
        '.portfolio-prism-layer',
        { yPercent: -4, opacity: 0.72 },
        {
          yPercent: 6,
          opacity: 0.95,
          ease: 'none',
          scrollTrigger: {
            trigger: '.portfolio-flow',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        },
      );
    });

    return () => {
      window.clearTimeout(openingReleaseTimer);
      ctx.revert();
      gsap.set('body', { overflow: '' });
      document.documentElement.classList.remove('motion-booted');
    };
  }, []);
}

function PortfolioPrismBackdrop() {
  return (
    <div className="portfolio-prism-layer" aria-hidden="true">
      <Prism
        animationType="3drotate"
        baseWidth={5.7}
        bloom={1.15}
        colorFrequency={1.18}
        glow={1.1}
        height={3.8}
        hueShift={-0.08}
        noise={0.24}
        offset={{ x: 90, y: -90 }}
        scale={3.05}
        timeScale={0.42}
        maxPixelRatio={1.15}
      />
    </div>
  );
}

function SignalWall() {
  const [selectedCard, setSelectedCard] = useState(null);
  const playerDialogRef = useRef(null);

  useEffect(() => {
    const dialog = playerDialogRef.current;
    if (!dialog) return;

    if (selectedCard && !dialog.open) {
      dialog.showModal();
    }

    if (!selectedCard && dialog.open) {
      dialog.close();
    }
  }, [selectedCard]);

  const closePlayer = () => setSelectedCard(null);

  const closeFromBackdrop = (event) => {
    if (event.target === event.currentTarget) closePlayer();
  };

  return (
    <section className="signal-section" id="signal">
      <p className="motion-chapter-title signal-chapter-title" aria-hidden="true">SIGNAL</p>
      <div className="shell">
        <div className="signal-stage" aria-label="邹宗麟项目影像墙">
          <div className="signal-copy-panel">
            <p className="eyebrow">能力展厅</p>
            <h2>把经历做成一张会发光的职业证据。</h2>
            <p>
              黑底里散开的影像，主要呈现我完成或参与制作的 AI 视频与商业宣传片：从脚本、分镜、画面生成到剪辑交付，让作品先替我说话。
            </p>
          </div>

          <div className="signal-photo-orbit" aria-label="漂浮项目照片卡片">
            {signalCards.map((card, index) => (
              <figure
                className={`signal-photo-card ${card.className}${card.visual ? ` signal-visual-${card.visual}` : ''}`}
                key={card.title}
              >
                {card.videoSrc ? (
                  <PerformanceVideo src={card.videoSrc} label={`${card.title} 视频卡片`} />
                ) : card.visual === 'touchpoints' ? (
                  <div className="signal-touchpoint-card" aria-hidden="true">
                    <div className="touchpoint-map">
                      <span className="touchpoint-link touchpoint-link-a" />
                      <span className="touchpoint-link touchpoint-link-b" />
                      <span className="touchpoint-link touchpoint-link-c" />
                      <span className="touchpoint-node touchpoint-facebook">Facebook</span>
                      <span className="touchpoint-node touchpoint-instagram">Instagram</span>
                      <span className="touchpoint-node touchpoint-youtube">YouTube</span>
                      <span className="touchpoint-node touchpoint-kol">KOL</span>
                    </div>
                    <div className="touchpoint-feed">
                      <span>Product question</span>
                      <span>Price inquiry</span>
                      <span>Comment feedback</span>
                      <span>Creator follow-up</span>
                    </div>
                  </div>
                ) : (
                  <div className="signal-card-plate" aria-hidden="true" />
                )}
                <figcaption>
                  {card.label ? <span>{card.label}</span> : null}
                  <strong>{card.title}</strong>
                  <small>{card.text}</small>
                </figcaption>
                {card.videoSrc ? (
                  <button
                    className="signal-card-open"
                    type="button"
                    onClick={() => setSelectedCard(card)}
                    aria-label={`打开 ${card.title} 视频作品`}
                  >
                    <span aria-hidden="true">播放作品</span>
                  </button>
                ) : null}
              </figure>
            ))}
          </div>
        </div>
      </div>
      <dialog
        ref={playerDialogRef}
        className="signal-video-dialog"
        aria-labelledby="signal-video-title"
        onClose={closePlayer}
        onClick={closeFromBackdrop}
      >
        {selectedCard ? (
          <div className="signal-video-player">
            <div className="signal-video-player-head">
              <div>
                {selectedCard.label ? <p>{selectedCard.label}</p> : null}
                <h3 id="signal-video-title">{selectedCard.title}</h3>
              </div>
              <button className="signal-video-close" type="button" onClick={closePlayer}>
                关闭
              </button>
            </div>
            <video
              className="signal-video-full"
              src={selectedCard.videoSrc}
              controls
              autoPlay
              playsInline
              preload="metadata"
            >
              抱歉，你的浏览器暂时无法播放此视频。
            </video>
          </div>
        ) : null}
      </dialog>
    </section>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
      <PerformanceVideo
        className="hero-video"
        src="/hero-opening.mp4"
        label="首页背景视频"
        poster="/hero-poster.svg"
        eager
      />
      <div className="hero-noise" />
      <nav className="nav">
        <a className="brand" href="#home" aria-label="返回首页">
          <span className="brand-mark">Z</span>
          <span className="brand-caption">ZOU ZONGLIN / AI CONTENT OPS</span>
        </a>
        <div className="nav-links" aria-label="主导航">
          <a href="#signal">能力</a>
          <a href="#profile">个人</a>
          <a href="#projects">项目</a>
          <a href="#strengths">优势</a>
        </div>
        <a className="nav-cta" href="mailto:1941812017@qq.com">联系我</a>
      </nav>

      <div className="hero-content shell">
        <div className="hero-text">
          <p className="eyebrow">AI 内容运营 / 海外社媒增长 / AIGC 视频实践</p>
          <h1>ZOU ZONGLIN</h1>
          <p className="hero-role">把 AI 工具、内容判断和业务结果接到同一条工作流里。</p>
          <div className="hero-lower">
            <div className="hero-left-stack">
              <p className="hero-lead">
                过往经历横跨海外社媒、电商经营、商业视频和 AI 自动化。我想加入正在做新产品、新内容、新增长的团队，把想法更快做成可验证的作品和结果。
              </p>
              <div className="hero-actions">
                <a className="primary-btn" href="#contact">联系我</a>
                <a className="secondary-btn" href="#projects">查看项目证据</a>
              </div>
            </div>
            <div className="hero-statement">
              <span>不是普通运营简历</span>
              <strong>是一份可验证的工作方式</strong>
            </div>
          </div>
          <div className="hero-proof-strip" aria-label="关键证明">
            <span>AI 视频流程提效 40%</span>
            <span>海外社媒矩阵从 0 到 1</span>
            <span>自营店铺 GMV 8W+</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Profile() {
  return (
    <section className="section profile-section" id="profile">
      <p className="motion-chapter-title" aria-hidden="true">PROFILE</p>
      <div className="shell profile-grid">
        <ProfileCard
          avatarUrl="/profile-character.png"
          iconUrl="/profile-icon-pattern.svg"
          grainUrl="/profile-grain.svg"
          miniAvatarUrl="/profile-character.png"
          name="邹宗麟"
          title="AI 内容运营 / AIGC 视频实践者"
          handle="邹宗麟"
          status="深圳 / 可沟通"
          contactText="联系我"
          innerGradient="linear-gradient(145deg, rgba(255,122,26,0.26), rgba(3,5,8,0.92) 46%, rgba(28,47,66,0.72) 72%, rgba(255,190,128,0.16))"
          behindGlowColor="rgba(255, 122, 26, 0.72)"
          onContactClick={() => {
            window.location.href = 'mailto:1941812017@qq.com';
          }}
        />

        <div className="profile-copy">
          <p className="eyebrow">个人简介</p>
          <h2>我不只会运营账号，我更关心内容如何真正变成增长和交付。</h2>
          <p>
            我是邹宗麟，来自深圳。过往经历横跨海外社媒运营、硬件产品内容、电商操盘、AIGC 视频探索和项目协同。
          </p>
          <p>
            这个网站不是一份传统简历，而是我希望向外界证明的一件事：我能把新工具、新产品、内容判断和业务结果连接起来，并且愿意用作品说明自己。
          </p>

          <div className="contact-strip">
            <span>深圳</span>
            <span>17688956143</span>
            <span>1941812017@qq.com</span>
          </div>
        </div>

        <div className="metric-grid">
          {metrics.map((item) => (
            <article className="metric-card" key={item.label}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
              <small>{item.note}</small>
            </article>
          ))}
        </div>

        <div className="timeline">
          {experiences.map((item) => (
            <article className="timeline-item" key={item.period}>
              <time>{item.period}</time>
              <h3>{item.role}</h3>
              <span>{item.company}</span>
              <p>{item.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="section" id="projects">
      <p className="motion-chapter-title" aria-hidden="true">PROJECTS</p>
      <div className="shell">
        <div className="section-heading">
          <p className="eyebrow">精选项目</p>
          <h2>每个项目都回答一个问题：我如何把内容做成结果。</h2>
        </div>
        <div className="project-grid">
          {projects.map((project) => (
            <BorderGlow
              animated
              backgroundColor="#080a0c"
              borderRadius={16}
              className="project-glow"
              colors={['#ff7a1a', '#ffbe80', '#38bdf8']}
              coneSpread={20}
              edgeSensitivity={32}
              fillOpacity={0.18}
              glowColor="24 100 58"
              glowIntensity={0.68}
              glowRadius={30}
              key={project.title}
            >
              <article className="project-card">
                <div className={`project-image ${project.imageClass}`}>
                  <div className="project-proof">
                    <span>{project.type}</span>
                    <strong>{project.stats[0]}</strong>
                  </div>
                </div>
                <div className="project-body">
                  <h3>{project.title}</h3>
                  <p>{project.copy}</p>
                  <dl className="project-evidence">
                    <div>
                      <dt>问题</dt>
                      <dd>{project.challenge}</dd>
                    </div>
                    <div>
                      <dt>动作</dt>
                      <dd>{project.action}</dd>
                    </div>
                    <div>
                      <dt>结果</dt>
                      <dd>{project.result}</dd>
                    </div>
                  </dl>
                  <div className="project-stats">
                    {project.stats.map((stat) => (
                      <span key={stat}>{stat}</span>
                    ))}
                  </div>
                  {project.href ? (
                    <a className="project-detail-link" href={project.href}>
                      进入项目页
                    </a>
                  ) : null}
                </div>
              </article>
            </BorderGlow>
          ))}
        </div>
      </div>
    </section>
  );
}

function Strengths() {
  return (
    <section className="section strengths-section" id="strengths">
      <p className="motion-chapter-title" aria-hidden="true">STRENGTHS</p>
      <div className="shell">
        <div className="section-heading">
          <p className="eyebrow">目标岗位适配</p>
          <h2>我想进入的不是普通运营岗，而是更靠近 AI 硬件、出海传播和市场拓展协同的位置。</h2>
        </div>
        <div className="strength-fit-panel">
          <div className="strength-fit-copy">
            <span>Target Role Fit</span>
            <h3>海外展会经验，是我从内容运营走向市场拓展和商务协同的关键证据。</h3>
            <p>
              我接触过硬件产品的海外传播，也参与过米兰国际车展这类国际化品牌活动支持。相比只做线上内容，我更想把内容、展会现场、用户线索和项目推进连接起来。
            </p>
          </div>
          <dl className="strength-fit-list">
            {targetFit.map(([label, value]) => (
              <div className="strength-fit-row" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="strength-grid">
          {strengths.map((item) => (
            <article className="strength-card" key={item.title}>
              <small>{item.kicker}</small>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <p className="motion-chapter-title" aria-hidden="true">CONTACT</p>
      <div className="shell contact-inner">
        <p className="eyebrow">下一步</p>
        <h2>如果你的团队在做新产品、新内容或海外增长，我们可以聊聊。</h2>
        <p>
          我正在寻找 AI 内容运营、AIGC 视频、海外社媒、出海内容、品牌内容与智能硬件市场相关机会。希望从一次认真沟通开始。
        </p>
        <div className="contact-actions">
          <a className="primary-btn" href="mailto:1941812017@qq.com">1941812017@qq.com</a>
          <a className="secondary-btn" href="tel:17688956143">17688956143</a>
        </div>
      </div>
    </section>
  );
}

const rootElement = document.getElementById('root');
const root = window.__zouPortfolioRoot ?? createRoot(rootElement);
window.__zouPortfolioRoot = root;
root.render(<App />);
