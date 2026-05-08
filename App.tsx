import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Dimensions,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, RadialGradient, Rect, Stop } from 'react-native-svg';
import {
  ArrowRight,
  Braces,
  Github,
  Linkedin,
  Mail,
  Monitor,
  Send,
  MapPin,
  Phone,
  Smartphone,
  Server,
  Wrench,
} from 'lucide-react-native';
import { profile } from './src/data/profile';

type Point = {
  id: number;
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
};

type StackTile = {
  label: string;
  icon: React.ComponentType<any>;
  color: string;
};

type SocialLink = {
  label: string;
  href: string;
  icon: React.ComponentType<any>;
  image?: number;
};

const SECTION_WIDTH = 1080;
const RESUME_URL = '/Fritz_Romero_CV.pdf';
const PROJECT_LOGOS: Record<string, number> = {
  Engagia: require('./assets/engagia-DZZMfryF.png'),
  Assetrakker: require('./assets/assetrakker.png'),
  'TD Management System': require('./assets/tms-DwJtJxe5.png'),
  Shopmetrix: require('./assets/shopmetrix-BuWbZ95I.png'),
};

function useWebFonts() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    const links = [
      {
        id: 'font-montserrat',
        href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap',
      },
      {
        id: 'font-raleway',
        href: 'https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700&display=swap',
      },
    ];

    const created: HTMLLinkElement[] = [];

    for (const item of links) {
      if (!document.getElementById(item.id)) {
        const link = document.createElement('link');
        link.id = item.id;
        link.rel = 'stylesheet';
        link.href = item.href;
        document.head.appendChild(link);
        created.push(link);
      }
    }

    document.body.style.margin = '0';
    document.body.style.backgroundColor = '#1a1a1a';
    document.body.style.color = '#f4efe8';
    document.body.style.fontFamily = 'Montserrat, sans-serif';

    return () => {
      created.forEach((link) => link.remove());
    };
  }, []);
}

function SectionTitle({ title, kicker }: { title: string; kicker?: string }) {
  const hover = useRef(new Animated.Value(0)).current;

  const animateIn = () => {
    Animated.timing(hover, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
  };

  const animateOut = () => {
    Animated.timing(hover, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  };

  const underlineShift = hover.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 18],
  });
  const underlineScale = hover.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });

  return (
    <Pressable onHoverIn={animateIn} onHoverOut={animateOut} onPressIn={animateIn} onPressOut={animateOut}>
      <View style={styles.sectionTitleWrap}>
        {kicker ? <Text style={styles.sectionKicker}>{kicker}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
        <Animated.View
          style={[
            styles.sectionUnderline,
            {
              transform: [{ translateX: underlineShift }, { scaleX: underlineScale }],
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

function ConnectingDotsBackground({ width, height }: { width: number; height: number }) {
  const mouse = useRef({ x: width / 2, y: height / 2 }).current;
  const frame = useRef<number | null>(null);
  const pointsRef = useRef<Point[]>([]);
  const [frameVersion, setFrameVersion] = useState(0);

  const layout = useMemo(() => {
    const spacing = Math.max(120, Math.min(width, height) / 8.5);
    const cols = Math.max(6, Math.ceil(width / spacing) + 1);
    const rows = Math.max(5, Math.ceil(height / spacing) + 1);
    const points: Point[] = [];
    const edges: Array<{ from: Point; to: Point; opacity: number }> = [];

    let id = 0;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const offset = row % 2 === 0 ? 0 : spacing * 0.35;
        const xBase = col * spacing + offset;
        const yBase = row * spacing * 0.92;
        const xJitter = ((row * 17 + col * 23) % 19) - 9;
        const yJitter = ((row * 29 + col * 11) % 17) - 8;
        const x = Math.max(-spacing, Math.min(width + spacing, xBase + xJitter));
        const y = Math.max(-spacing, Math.min(height + spacing, yBase + yJitter));
        points.push({
          id,
          x,
          y,
          radius: 1.3 + (((row + col) % 4) * 0.55),
          vx: (((row * 13 + col * 7) % 9) - 4) * 0.12,
          vy: (((row * 5 + col * 19) % 9) - 4) * 0.12,
        });
        id += 1;
      }
    }

    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const from = points[i];
        const to = points[j];
        const dx = from.x - to.x;
        const dy = from.y - to.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= spacing * 1.2) {
          const opacity = Math.max(0.08, 0.42 - distance / (spacing * 4));
          edges.push({ from, to, opacity });
        }
      }
    }

    return { points, edges, spacing };
  }, [width, height]);

  useEffect(() => {
    pointsRef.current = layout.points.map((point) => ({ ...point }));
  }, [layout.points]);

  useEffect(() => {
    const step = () => {
      const next = pointsRef.current.map((point) => ({ ...point }));

      for (const point of next) {
        point.x += point.vx;
        point.y += point.vy;

        if (point.x < 0 || point.x > width) {
          point.vx *= -1;
          point.x = Math.max(0, Math.min(width, point.x));
        }
        if (point.y < 0 || point.y > height) {
          point.vy *= -1;
          point.y = Math.max(0, Math.min(height, point.y));
        }
      }

      pointsRef.current = next;
      setFrameVersion((value) => value + 1);
      frame.current = requestAnimationFrame(step);
    };

    frame.current = requestAnimationFrame(step);

    return () => {
      if (frame.current != null) {
        cancelAnimationFrame(frame.current);
      }
    };
  }, [width, height, layout.points]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return;
    }

    const onMove = (event: MouseEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouse]);

  const currentPoints = pointsRef.current.length > 0 ? pointsRef.current : layout.points;

  const edges = useMemo(() => {
    const points = pointsRef.current.length > 0 ? pointsRef.current : layout.points;
    return points.flatMap((from, index) =>
      points.slice(index + 1).flatMap((to) => {
        const dx = from.x - to.x;
        const dy = from.y - to.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > layout.spacing * 1.2) {
          return [];
        }
        const opacity = Math.max(0.08, 0.42 - distance / (layout.spacing * 4));
        return [{ from, to, opacity }];
      })
    );
  }, [layout.spacing, layout.points, width, height, frameVersion]);

  const mouseEdges = useMemo(() => {
    if (Platform.OS !== 'web') {
      return [] as Array<{ x1: number; y1: number; x2: number; y2: number; opacity: number }>;
    }

    const points = pointsRef.current.length > 0 ? pointsRef.current : layout.points;

    return points
      .map((point) => {
        const dx = point.x - mouse.x;
        const dy = point.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 170) {
          return null;
        }
        return {
          x1: point.x,
          y1: point.y,
          x2: mouse.x,
          y2: mouse.y,
          opacity: Math.max(0.08, 0.38 - distance / 400),
        };
      })
      .filter(Boolean) as Array<{ x1: number; y1: number; x2: number; y2: number; opacity: number }>;
  }, [layout.points, mouse.x, mouse.y, width, height, frameVersion]);

  return (
    <View pointerEvents="none" style={styles.backgroundWrap}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <LinearGradient id="bgGradient" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#181818" />
            <Stop offset="100%" stopColor="#232323" />
          </LinearGradient>
          <RadialGradient id="glowOne" cx="50%" cy="50%" rx="65%" ry="65%">
            <Stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
            <Stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x={0} y={0} width={width} height={height} fill="url(#bgGradient)" />
        <Circle cx={width * 0.52} cy={height * 0.45} r={Math.max(width, height) * 0.5} fill="url(#glowOne)" />

        {edges.map((edge, index) => (
          <Line
            key={`${edge.from.id}-${edge.to.id}-${index}`}
            x1={edge.from.x}
            y1={edge.from.y}
            x2={edge.to.x}
            y2={edge.to.y}
            stroke="#ffffff"
            strokeWidth={0.8}
            strokeOpacity={edge.opacity}
          />
        ))}

        {mouseEdges.map((edge, index) => (
          <Line
            key={`mouse-${index}`}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            stroke="#dce4ee"
            strokeWidth={0.8}
            strokeOpacity={edge.opacity}
          />
        ))}

        {currentPoints.map((point) => (
          <Circle key={point.id} cx={point.x} cy={point.y} r={point.radius} fill="#ffffff" opacity={0.92} />
        ))}
      </Svg>
    </View>
  );
}

export default function App() {
  useWebFonts();
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef<ScrollView>(null);
  const contentY = useRef(0);
  const aboutY = useRef(0);
  const experienceY = useRef(0);
  const projectsY = useRef(0);
  const educationY = useRef(0);
  const contactY = useRef(0);
  const navHeight = useRef(0);
  const pendingScrollTarget = useRef<string | null>(null);
  const [showContent, setShowContent] = useState(false);
  const [activeStack, setActiveStack] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [layoutVersion, setLayoutVersion] = useState(0);
  const [scrollRequest, setScrollRequest] = useState(0);
  const [navHover, setNavHover] = useState<string | null>(null);
  const [stackHover, setStackHover] = useState<number | null>(null);
  const [iconHover, setIconHover] = useState<string | null>(null);
  const [socialHover, setSocialHover] = useState<string | null>(null);
  const [contactForm, setContactForm] = useState({
    email: '',
    subject: '',
    message: '',
  });

  const stackGroups = useMemo(
    () => [
      {
        label: 'Android',
        title: 'Android',
        detail: 'Kotlin, MVVM, Jetpack, Coroutines, Hilt, Material Design',
        items: [
          { label: 'Android', icon: Smartphone, color: '#3ddc84' },
          { label: 'Kotlin', icon: Braces, color: '#8c6dfd' },
          { label: 'Jetpack', icon: Monitor, color: '#f4efe8' },
        ],
      },
      {
        label: 'Backend',
        title: 'Backend',
        detail: 'PHP, CakePHP, REST APIs, MySQL, authentication, validation',
        items: [
          { label: 'CakePHP', icon: Server, color: '#ff6f61' },
          { label: 'MySQL', icon: Server, color: '#4ea5d9' },
          { label: 'REST APIs', icon: Braces, color: '#f4efe8' },
        ],
      },
      {
        label: 'Frontend',
        title: 'Frontend',
        detail: 'React.js, JavaScript, HTML, CSS, reusable UI patterns',
        items: [
          { label: 'React', icon: Monitor, color: '#61dafb' },
          { label: 'CSS', icon: Braces, color: '#6cc3ff' },
          { label: 'HTML', icon: Braces, color: '#ff8a5b' },
        ],
      },
      {
        label: 'Tools',
        title: 'Tools',
        detail: 'Git, GitHub, CI/CD, system coordination, API integration',
        items: [
          { label: 'GitHub', icon: Github, color: '#f4efe8' },
          { label: 'Git', icon: Wrench, color: '#ff4d5a' },
          { label: 'CI/CD', icon: Server, color: '#f2c94c' },
        ],
      },
    ] as Array<{
      label: string;
      title: string;
      detail: string;
      items: StackTile[];
    }>,
    []
  );
  const experienceAnimations = useRef(profile.experience.map(() => new Animated.Value(0))).current;
  const experienceSeen = useRef(profile.experience.map(() => false)).current;
  const experienceMetrics = useRef(profile.experience.map(() => ({ top: 0, height: 0 })));

  useEffect(() => {
    if (!showContent) {
      return;
    }

    const viewportTop = scrollY;
    const viewportBottom = scrollY + height;

    profile.experience.forEach((_, index) => {
      if (experienceSeen[index]) {
        return;
      }

      const metrics = experienceMetrics.current[index];
      const itemTop = contentY.current + experienceY.current + metrics.top;
      const itemBottom = itemTop + metrics.height;
      const isVisible = itemBottom >= viewportTop + height * 0.12 && itemTop <= viewportBottom - 24;

      if (isVisible) {
        experienceSeen[index] = true;
        Animated.timing(experienceAnimations[index], {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      }
    });
  }, [experienceAnimations, experienceSeen, height, layoutVersion, scrollY, showContent]);

  const socialLinks = useMemo<SocialLink[]>(
    () => [
      { label: 'LinkedIn', href: profile.linkedin, icon: Linkedin },
      { label: 'GitHub', href: profile.github, icon: Github },
      { label: 'Viber', href: profile.viber, icon: Github, image: require('./assets/viber.png') },
      { label: 'Gmail', href: `mailto:${profile.email}`, icon: Mail },
      { label: 'Telegram', href: profile.telegram, icon: Send },
    ],
    []
  );

  const openSection = async (section: string) => {
    pendingScrollTarget.current = section;
    setShowContent(true);
    setScrollRequest((value) => value + 1);
  };

  const openContact = () => {
    const email = `mailto:${profile.email}`;
    Linking.openURL(email).catch(() => {});
  };

  const openLink = (href: string) => {
    Linking.openURL(href).catch(() => {});
  };

  const submitContact = () => {
    const subject = encodeURIComponent(contactForm.subject || 'Portfolio inquiry');
    const body = encodeURIComponent(
      `From: ${contactForm.email || 'Not provided'}\n\n${contactForm.message || ''}`
    );
    const href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    Linking.openURL(href).catch(() => {});
  };

  const openResume = async () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const link = document.createElement('a');
      link.href = RESUME_URL;
      link.download = 'Fritz_Romero_CV.pdf';
      link.rel = 'noopener noreferrer';
      link.target = '_self';
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }
    Linking.openURL(RESUME_URL).catch(() => {});
  };

  const activeNavKey = useMemo(() => {
    if (showContent && contentHeight > 0 && scrollY + height >= contentHeight - 96) {
      return 'contact';
    }

    const sections = [
      { key: 'home', y: 0 },
      { key: 'about', y: contentY.current + aboutY.current - navHeight.current - 18 },
      { key: 'projects', y: contentY.current + projectsY.current - navHeight.current - 18 },
      { key: 'contact', y: contentY.current + contactY.current - navHeight.current - 18 },
    ] as const;

    let current = 'home';
    for (const section of sections) {
      if (scrollY + 120 >= section.y) {
        current = section.key;
      }
    }
    return current;
  }, [contentHeight, height, scrollY, layoutVersion, showContent]);

  const navItems = [
    { key: 'home', label: 'Home' },
    { key: 'about', label: 'About' },
    { key: 'projects', label: 'Projects' },
    { key: 'contact', label: 'Contact' },
  ] as const;

  useEffect(() => {
    if (!showContent || !pendingScrollTarget.current) {
      return;
    }

    const target = pendingScrollTarget.current;
    const targetReady =
      target === 'home' ||
      (target === 'about' && aboutY.current > 0) ||
      (target === 'projects' && projectsY.current > 0) ||
      (target === 'education' && educationY.current > 0) ||
      (target === 'contact' && contactY.current > 0);

    if (!targetReady || navHeight.current === 0) {
      return;
    }

    const offsets: Record<string, number> = {
      home: 0,
      about: contentY.current + aboutY.current - navHeight.current - 18,
      projects: contentY.current + projectsY.current - navHeight.current - 18,
      education: contentY.current + educationY.current - navHeight.current - 18,
      contact: contentY.current + contactY.current - navHeight.current - 18,
    };
    const destination = Math.max(0, offsets[target] ?? 0);

    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ y: destination, animated: true });
      pendingScrollTarget.current = null;
    }, 40);

    return () => clearTimeout(timer);
  }, [showContent, layoutVersion, scrollRequest]);

  return (
    <View style={styles.screen}>
      <View style={styles.pageBackground} pointerEvents="none">
        <ConnectingDotsBackground width={width} height={height} />
      </View>
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={showContent ? [1] : undefined}
          onContentSizeChange={(_, nextHeight) => setContentHeight(nextHeight)}
          onScroll={(event) => {
            setScrollY(event.nativeEvent.contentOffset.y);
          }}
        scrollEventThrottle={16}
      >
        <View style={[styles.hero, { minHeight: height }]}>
          <View style={styles.heroShade} />
          <View style={styles.heroContent}>
            <View style={styles.heroCenter}>
              <Text style={styles.heroEyebrow}>Full stack developer</Text>
              <Text style={styles.heroTitle}>
                {`Hello, I'm `}
                <Text style={styles.heroAccent}>Fritz Gerald Romero</Text>
                {'.'}
              </Text>
              <Text style={styles.heroSubtitle}>I'm a full stack web developer.</Text>
              <Pressable
                onPress={() => openSection('about')}
                style={({ pressed }) => [styles.heroButton, pressed && styles.heroButtonPressed]}
              >
                <Text style={styles.heroButtonText}>View my work</Text>
                <ArrowRight size={16} color="#f4efe8" strokeWidth={2.2} />
              </Pressable>
            </View>
          </View>
        </View>

        {showContent ? (
          <View
            style={styles.stickyNavWrap}
            onLayout={(event) => {
              navHeight.current = event.nativeEvent.layout.height;
              setLayoutVersion((value) => value + 1);
            }}
          >
            <View style={styles.navBar}>
              <Text style={styles.brand}>FGR</Text>
              <View style={styles.navLinks}>
                {navItems.map((item) => {
                  const active = navHover === item.key || activeNavKey === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => openSection(item.key)}
                      onHoverIn={() => setNavHover(item.key)}
                      onHoverOut={() => setNavHover((current) => (current === item.key ? null : current))}
                      onPressIn={() => setNavHover(item.key)}
                      onPressOut={() => setNavHover(null)}
                    >
                      <Text style={[styles.navLink, active && styles.navLinkActive]}>{item.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ) : null}

        {showContent ? (
          <View
            onLayout={(event) => {
              contentY.current = event.nativeEvent.layout.y;
              setLayoutVersion((value) => value + 1);
            }}
            style={styles.mainContent}
          >
            <View
              style={styles.sectionShell}
              onLayout={(event) => {
                aboutY.current = event.nativeEvent.layout.y;
                setLayoutVersion((value) => value + 1);
              }}
            >
              <SectionTitle kicker="01" title="About" />
              <View style={styles.aboutGrid}>
                <View style={styles.photoCard}>
                  <Image source={require('./assets/fgm-photo.jpg')} style={styles.photo} resizeMode="cover" />
                  <Text style={styles.photoLabel}>F G R</Text>
                </View>

                <View style={styles.copyCard}>
                  <Text style={styles.bodyCopy}>{profile.summary}</Text>
                  <Pressable onPress={openResume} style={({ pressed }) => [styles.resumeButton, pressed && styles.resumeButtonPressed]}>
                    <Text style={styles.resumeButtonText}>Download Resume</Text>
                  </Pressable>
                  <View style={styles.socialRow}>
                    {socialLinks.map((item) => {
                      const hovered = socialHover === item.label;
                      return (
                        <Pressable
                          key={item.label}
                          accessibilityLabel={item.label}
                          onPress={() => openLink(item.href)}
                          onHoverIn={() => setSocialHover(item.label)}
                          onHoverOut={() => setSocialHover((current) => (current === item.label ? null : current))}
                          onPressIn={() => setSocialHover(item.label)}
                          onPressOut={() => setSocialHover(null)}
                          style={({ pressed }) => [
                            styles.socialButton,
                            hovered && styles.socialButtonHover,
                            pressed && styles.socialButtonPressed,
                          ]}
                        >
                          {hovered ? <View pointerEvents="none" style={styles.socialGlow} /> : null}
                          {item.image ? (
                            <Image source={item.image} style={styles.socialImage} resizeMode="contain" />
                          ) : (
                            <item.icon size={20} color="#f4efe8" strokeWidth={2.2} />
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>

              <View style={styles.subSection}>
                <SectionTitle kicker="02" title="Experience" />
                <View
                  style={styles.timelineWrap}
                  onLayout={(event) => {
                    experienceY.current = event.nativeEvent.layout.y;
                    setLayoutVersion((value) => value + 1);
                  }}
                >
                <View style={styles.timelineRail} />
                  {profile.experience.map((item, index) => {
                    const entrance = experienceAnimations[index] ?? new Animated.Value(1);
                    return (
                      <Animated.View
                        key={`${item.period}-${item.title}`}
                        onLayout={(event) => {
                          experienceMetrics.current[index] = {
                            top: event.nativeEvent.layout.y,
                            height: event.nativeEvent.layout.height,
                          };
                          setLayoutVersion((value) => value + 1);
                        }}
                        style={[
                          styles.timelineItem,
                          {
                            opacity: entrance,
                            transform: [
                              {
                                translateX: entrance.interpolate({
                                  inputRange: [0, 1],
                                  outputRange: [-56, 0],
                                }),
                              },
                            ],
                          },
                        ]}
                      >
                        <View style={styles.timelineMarkerWrap}>
                          <View style={styles.timelineMarker} />
                          {index !== profile.experience.length - 1 ? <View style={styles.timelineConnector} /> : null}
                        </View>
                        <View style={styles.timelineCard}>
                          <Text style={styles.timelinePeriod}>{item.period}</Text>
                          <View style={styles.timelineBody}>
                            <Text style={styles.timelineTitle}>{item.title}</Text>
                            <Text style={styles.timelineCompany}>{item.company}</Text>
                            <Text style={styles.timelineDetail}>{item.detail}</Text>
                          </View>
                        </View>
                      </Animated.View>
                    );
                  })}
                </View>
              </View>

              <View style={styles.subSection}>
                <SectionTitle kicker="03" title="Language and Tools" />
                <Text style={styles.helperText}>Tap a category to preview the stack.</Text>
                <View style={styles.tabsRow}>
                  {stackGroups.map((item, index) => {
                    const active = index === activeStack;
                    const hovered = stackHover === index;
                    return (
                      <Pressable
                        key={item.label}
                        onPress={() => setActiveStack(index)}
                        onHoverIn={() => setStackHover(index)}
                        onHoverOut={() => setStackHover((current) => (current === index ? null : current))}
                        style={({ pressed }) => [
                          styles.tab,
                          active && styles.tabActive,
                          !active && hovered && styles.tabHover,
                          pressed && styles.tabPressed,
                        ]}
                      >
                        <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                  <View style={styles.stackPanel}>
                    <Text style={styles.stackTitle}>{stackGroups[activeStack].title}</Text>
                    <Text style={styles.stackDetail}>{stackGroups[activeStack].detail}</Text>
                    <View style={styles.iconGrid}>
                      {stackGroups[activeStack].items.map((skill) => {
                        const Icon = skill.icon;
                        const hovered = iconHover === skill.label;
                        return (
                          <Pressable
                            key={skill.label}
                            onHoverIn={() => setIconHover(skill.label)}
                            onHoverOut={() => setIconHover((current) => (current === skill.label ? null : current))}
                            onPressIn={() => setIconHover(skill.label)}
                            onPressOut={() => setIconHover(null)}
                            style={styles.iconTile}
                          >
                            {hovered ? (
                              <View
                                pointerEvents="none"
                                style={[
                                  styles.iconGlow,
                                  {
                                    backgroundColor: skill.color,
                                    opacity: 0.34,
                                  },
                                ]}
                              />
                            ) : null}
                            <View style={[styles.iconBadge, { backgroundColor: skill.color }]}>
                              <Icon size={24} color="#111111" strokeWidth={2.1} />
                            </View>
                            <Text style={styles.iconLabel}>{skill.label}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
              </View>
            </View>

            <View
              style={styles.sectionShell}
              onLayout={(event) => {
                projectsY.current = event.nativeEvent.layout.y;
                setLayoutVersion((value) => value + 1);
              }}
            >
              <SectionTitle kicker="04" title="Projects" />
              <View style={styles.projectGrid}>
                {profile.projects.map((project) => (
                  <View key={project.title} style={styles.projectCard}>
                    <Text style={styles.projectType}>{project.type}</Text>
                    <View style={styles.projectTitleRow}>
                      <Image source={PROJECT_LOGOS[project.title]} style={styles.projectLogo} resizeMode="contain" />
                      <View style={styles.projectTitleDivider} />
                      <Text style={styles.projectTitle}>{project.title}</Text>
                    </View>
                    <Text style={styles.projectCopy}>{project.description}</Text>
                    <View style={styles.projectTechRow}>
                      {project.tech.map((tech) => (
                        <View key={tech} style={styles.techChip}>
                          <Text style={styles.techText}>{tech}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View
              style={styles.sectionShell}
              onLayout={(event) => {
                educationY.current = event.nativeEvent.layout.y;
                setLayoutVersion((value) => value + 1);
              }}
            >
              <SectionTitle kicker="05" title="Education" />
              {profile.education.map((item) => (
                <View key={`${item.period}-${item.title}`} style={styles.educationCard}>
                  <Text style={styles.timelinePeriod}>{item.period}</Text>
                  <View style={styles.timelineBody}>
                    <Text style={styles.timelineTitle}>{item.title}</Text>
                    <Text style={styles.timelineCompany}>{item.company}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View
              style={styles.sectionShell}
              onLayout={(event) => {
                contactY.current = event.nativeEvent.layout.y;
                setLayoutVersion((value) => value + 1);
              }}
            >
              <SectionTitle kicker="06" title="Contact" />
              <View style={styles.contactCard}>
                <View style={styles.contactList}>
                  <View style={styles.contactItem}>
                    <MapPin size={16} color="#ff4d5a" />
                    <Text style={styles.contactText}>{profile.location}</Text>
                  </View>
                  <View style={styles.contactItem}>
                    <Phone size={16} color="#ff4d5a" />
                    <Text style={styles.contactText}>{profile.phone}</Text>
                  </View>
                  <View style={styles.contactItem}>
                    <Mail size={16} color="#ff4d5a" />
                    <Text style={styles.contactText}>{profile.email}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.contactFormCard}>
                <Text style={styles.contactFormTitle}>Send an email</Text>
                <Text style={styles.contactFormSubtitle}>Use the form below and I will receive the details in my mail client.</Text>
                <TextInput
                  value={contactForm.email}
                  onChangeText={(text) => setContactForm((current) => ({ ...current, email: text }))}
                  placeholder="Your Email"
                  placeholderTextColor="rgba(244, 239, 232, 0.45)"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />
                <TextInput
                  value={contactForm.subject}
                  onChangeText={(text) => setContactForm((current) => ({ ...current, subject: text }))}
                  placeholder="Subject"
                  placeholderTextColor="rgba(244, 239, 232, 0.45)"
                  style={styles.input}
                />
                <TextInput
                  value={contactForm.message}
                  onChangeText={(text) => setContactForm((current) => ({ ...current, message: text }))}
                  placeholder="Message"
                  placeholderTextColor="rgba(244, 239, 232, 0.45)"
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  style={[styles.input, styles.messageInput]}
                />
                <Pressable onPress={submitContact} style={({ pressed }) => [styles.submitButton, pressed && styles.submitButtonPressed]}>
                  <Text style={styles.submitButtonText}>Submit</Text>
                </Pressable>
              </View>
            </View>
          </View>
          ) : null}
          <View style={styles.footerMark}>
            <Text style={styles.footerMarkText}>FGR ©2026</Text>
          </View>
        </ScrollView>
      </View>
    );
  }

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  scroll: {
    flex: 1,
    zIndex: 1,
  },
  pageBackground: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  contentContainer: {
    backgroundColor: 'transparent',
  },
  hero: {
    width: '100%',
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  backgroundWrap: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a1a',
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(26, 26, 26, 0.14)',
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 10, 0.12)',
  },
  heroContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  heroCenter: {
    width: '100%',
    maxWidth: 720,
    alignItems: 'center',
  },
  heroEyebrow: {
    color: '#ff4d5a',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    marginBottom: 16,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  heroTitle: {
    color: '#f4efe8',
    fontSize: 58,
    lineHeight: 66,
    fontWeight: '800',
    letterSpacing: -1.2,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
    marginBottom: 16,
    textAlign: 'center',
    flexWrap: 'nowrap',
  },
  heroAccent: {
    color: '#ff4d5a',
  },
  heroSubtitle: {
    color: 'rgba(244, 239, 232, 0.84)',
    fontSize: 30,
    lineHeight: 30,
    fontWeight: '400',
    marginBottom: 28,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
    textAlign: 'center',
  },
  heroButton: {
    minHeight: 52,
    paddingHorizontal: 22,
    borderRadius: 999,
    backgroundColor: '#ff4d5a',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  heroButtonText: {
    color: '#f4efe8',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  mainContent: {
    width: '100%',
    paddingBottom: 64,
    paddingTop: 12,
    backgroundColor: 'transparent',
  },
  stickyNavWrap: {
    width: '100%',
    backgroundColor: '#1a1a1a',
    zIndex: 10,
  },
  navBar: {
    width: '100%',
    maxWidth: '100%',
    alignSelf: 'stretch',
    paddingHorizontal: 28,
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fixedNavBar: {
    borderRadius: 0,
    backgroundColor: 'rgba(26, 26, 26, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)' } as any) : {}),
  },
  brand: {
    color: '#f4efe8',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  navLink: {
    color: '#f4efe8',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  navLinkActive: {
    color: '#ff4d5a',
  },
  sectionShell: {
    width: '100%',
    maxWidth: SECTION_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 18,
    backgroundColor: 'transparent',
  },
  sectionTitleWrap: {
    marginBottom: 22,
  },
  sectionKicker: {
    color: '#ff4d5a',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 8,
    textTransform: 'uppercase',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  sectionTitle: {
    color: '#f4efe8',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  sectionUnderline: {
    width: 72,
    height: 3,
    borderRadius: 999,
    backgroundColor: '#ff4d5a',
    marginTop: 10,
  },
  aboutGrid: {
    flexDirection: 'row',
    gap: 18,
    flexWrap: 'wrap',
  },
  photoCard: {
    width: 340,
    borderRadius: 24,
    backgroundColor: '#242024',
    padding: 16,
  },
  photo: {
    width: '100%',
    height: 340,
    borderRadius: 16,
    backgroundColor: '#111',
  },
  photoLabel: {
    color: '#f4efe8',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 5,
    marginTop: 14,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  copyCard: {
    flex: 1,
    minWidth: 320,
    borderRadius: 24,
    backgroundColor: '#242024',
    padding: 24,
  },
  bodyCopy: {
    color: 'rgba(244, 239, 232, 0.88)',
    fontSize: 18,
    lineHeight: 30,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  resumeButton: {
    alignSelf: 'flex-start',
    marginTop: 20,
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 999,
    backgroundColor: '#ff4d5a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeButtonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  resumeButtonText: {
    color: '#f4efe8',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  socialButton: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(244, 239, 232, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
    overflow: 'hidden',
    position: 'relative',
  },
  socialButtonHover: {
    backgroundColor: 'rgba(244, 239, 232, 0.16)',
    borderColor: 'rgba(255, 77, 90, 0.42)',
  },
  socialImage: {
    width: 24,
    height: 24,
  },
  socialGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 77, 90, 0.18)',
    shadowColor: '#ff4d5a',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  socialButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
  subSection: {
    marginTop: 26,
  },
  timelineWrap: {
    position: 'relative',
    paddingLeft: 10,
  },
  timelineRail: {
    position: 'absolute',
    left: 22,
    top: 10,
    bottom: 10,
    width: 2,
    backgroundColor: 'rgba(244, 239, 232, 0.18)',
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
    alignItems: 'stretch',
  },
  timelineMarkerWrap: {
    width: 34,
    alignItems: 'center',
  },
  timelineMarker: {
    width: 12,
    height: 12,
    borderRadius: 999,
    marginTop: 24,
    backgroundColor: '#ff4d5a',
    borderWidth: 2,
    borderColor: '#f4efe8',
  },
  timelineConnector: {
    width: 2,
    flex: 1,
    minHeight: 28,
    backgroundColor: 'rgba(244, 239, 232, 0.18)',
  },
  timelineCard: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: 'rgba(36, 32, 36, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
  },
  timelinePeriod: {
    color: '#ff4d5a',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
    marginBottom: 8,
  },
  timelineBody: {
    flex: 1,
  },
  timelineTitle: {
    color: '#f4efe8',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  timelineCompany: {
    color: 'rgba(244, 239, 232, 0.74)',
    fontSize: 15,
    marginBottom: 10,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  timelineDetail: {
    color: 'rgba(244, 239, 232, 0.82)',
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  helperText: {
    color: 'rgba(244, 239, 232, 0.68)',
    fontSize: 15,
    marginBottom: 16,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  tabsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  tab: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.18)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  tabActive: {
    backgroundColor: '#f4efe8',
    borderColor: '#f4efe8',
  },
  tabHover: {
    backgroundColor: 'rgba(244, 239, 232, 0.10)',
    borderColor: 'rgba(244, 239, 232, 0.30)',
  },
  tabPressed: {
    opacity: 0.92,
  },
  tabText: {
    color: '#f4efe8',
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  tabTextActive: {
    color: '#1a1a1a',
  },
  stackPanel: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
    backgroundColor: '#201c20',
    padding: 22,
  },
  stackTitle: {
    color: '#f4efe8',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  stackDetail: {
    color: 'rgba(244, 239, 232, 0.76)',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 18,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  iconTile: {
    width: 124,
    minHeight: 132,
    borderRadius: 22,
    backgroundColor: 'rgba(244, 239, 232, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  iconGlow: {
    position: 'absolute',
    top: 10,
    left: '50%',
    width: 82,
    height: 82,
    marginLeft: -41,
    borderRadius: 999,
    shadowColor: '#ffffff',
    shadowOpacity: 0.32,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    zIndex: 1,
  },
  iconLabel: {
    color: '#f4efe8',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
    zIndex: 1,
  },
  projectGrid: {
    flexDirection: 'column',
    gap: 18,
  },
  projectCard: {
    width: '100%',
    borderRadius: 24,
    backgroundColor: '#242024',
    padding: 22,
    minHeight: 220,
  },
  projectType: {
    color: '#ff4d5a',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 10,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  projectTitle: {
    color: '#f4efe8',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  projectTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  projectLogo: {
    width: 64,
    height: 64,
  },
  projectTitleDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(244, 239, 232, 0.18)',
  },
  projectCopy: {
    color: 'rgba(244, 239, 232, 0.82)',
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  projectTechRow: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  techChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(244, 239, 232, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
  },
  techText: {
    color: '#f4efe8',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  educationCard: {
    flexDirection: 'row',
    gap: 18,
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginBottom: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(36, 32, 36, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
  },
  contactCard: {
    borderRadius: 24,
    backgroundColor: '#242024',
    padding: 24,
  },
  contactLead: {
    color: '#f4efe8',
    fontSize: 18,
    lineHeight: 28,
    marginBottom: 18,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  contactList: {
    gap: 14,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  contactText: {
    color: 'rgba(244, 239, 232, 0.84)',
    fontSize: 15,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  contactFormCard: {
    marginTop: 18,
    borderRadius: 24,
    backgroundColor: '#242024',
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
  },
  contactFormTitle: {
    color: '#f4efe8',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  contactFormSubtitle: {
    color: 'rgba(244, 239, 232, 0.72)',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 18,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(244, 239, 232, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(244, 239, 232, 0.12)',
    color: '#f4efe8',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 15,
    fontFamily: Platform.OS === 'web' ? 'Raleway' : 'System',
  },
  messageInput: {
    minHeight: 140,
  },
  submitButton: {
    alignSelf: 'flex-start',
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ff4d5a',
  },
  submitButtonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  submitButtonText: {
    color: '#f4efe8',
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
  footerMark: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 26,
  },
  footerMarkText: {
    color: 'rgba(244, 239, 232, 0.7)',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2.4,
    fontFamily: Platform.OS === 'web' ? 'Montserrat' : 'System',
  },
});
