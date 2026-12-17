/* ============================================================
 * 小小英语岛 · 内容数据
 * 主题：救援汽车机器人（汽车人）+ 救援小狗队（汪汪队风格）
 * 6 个场景，每章 7 句对话 + 1 首韵律儿歌 + 4 个单词卡
 * 说明：角色均为本应用原创设计，只是风格上致敬"会变形的救援车"和
 *       "小狗救援队"两类小朋友喜欢的动画片，不使用任何受版权保护的形象。
 * 想改内容只改这个文件，然后运行 tools/build-audio.mjs 重新生成音频
 * ============================================================ */
window.KIDS_DATA = {
  version: 3,
  title: '小小英语岛',
  subtitle: '每天 10 分钟 · 和汽车人、救援小狗一起说英语',
  chapters: [
    {
      id: 'garage',
      no: 1,
      scene: 'garage',
      emoji: '⚙️',
      title: 'Wake Up, Rescue Bots!',
      cn: '汽车人起床啦',
      goal: '学会打招呼，说出身体部位和"准备好"',
      cast: ['bolt', 'rush', 'tank'],
      lines: [
        { who: 'rush', en: 'Good morning! Time to wake up.', cn: '早上好！该起床啦。',
          face: { bolt: 'sleep', rush: 'happy', tank: 'sleep' }, fx: 'sunrise' },
        { who: 'bolt', en: 'Beep beep! I am awake.', cn: '嘀嘀！我醒啦。',
          face: { bolt: 'happy', rush: 'happy', tank: 'idle' }, fx: 'speed' },
        { who: 'tank', en: 'I have big strong arms.', cn: '我有强壮的大手臂。',
          face: { bolt: 'idle', rush: 'wow', tank: 'cheer' }, fx: 'shine' },
        { who: 'bolt', en: "Let's transform now!", cn: '我们现在变形吧！',
          face: { bolt: 'cheer', rush: 'cheer', tank: 'cheer' }, fx: 'speed' },
        { who: 'rush', en: 'Wow! Wheels to hands!', cn: '哇！轮子变成手！',
          face: { bolt: 'happy', rush: 'wow', tank: 'wow' }, fx: 'sparkle' },
        { who: 'tank', en: 'I am ready to go.', cn: '我准备好出发啦。',
          face: { bolt: 'happy', rush: 'happy', tank: 'cheer' }, fx: 'dust' },
        { who: 'bolt', en: 'Good morning, team!', cn: '早上好，队员们！',
          face: { bolt: 'cheer', rush: 'happy', tank: 'happy' }, fx: 'hearts' }
      ],
      chant: {
        title: 'Wake Up, Rescue Bots!',
        cn: '汽车人起床歌',
        lines: [
          { en: 'Wake up, wake up, the sun is up.', cn: '起床啦起床啦，太阳升起来。', beats: 4 },
          { en: 'Beep beep beep, let us go go go.', cn: '嘀嘀嘀，我们出发出发出发。', beats: 4 },
          { en: 'Transform, transform, wheels to hands.', cn: '变形变形，轮子变小手。', beats: 4 },
          { en: 'Wake up, wake up, a brand new day!', cn: '起床啦起床啦，新的一天！', beats: 4 }
        ]
      },
      words: [
        { w: 'wake', ipa: '/weɪk/', cn: '醒来' },
        { w: 'strong', ipa: '/strɒŋ/', cn: '强壮的' },
        { w: 'wheel', ipa: '/wiːl/', cn: '轮子' },
        { w: 'ready', ipa: '/ˈredi/', cn: '准备好了' }
      ]
    },
    {
      id: 'kitchen',
      no: 2,
      scene: 'kitchen',
      emoji: '🥞',
      title: 'Power Breakfast',
      cn: '能量早餐',
      goal: '学会说想吃什么、好不好吃，礼貌地说谢谢',
      cast: ['biscuit', 'ziggy', 'bolt'],
      lines: [
        { who: 'bolt', en: 'Breakfast is ready!', cn: '早餐好啦！',
          face: { biscuit: 'happy', ziggy: 'happy', bolt: 'cheer' }, fx: 'steam' },
        { who: 'biscuit', en: 'I want some milk, please.', cn: '我想要一点牛奶，谢谢。',
          face: { biscuit: 'idle', ziggy: 'happy', bolt: 'idle' }, fx: 'sparkle' },
        { who: 'ziggy', en: 'Here you are. It is warm.', cn: '给你。还是热乎的。',
          face: { biscuit: 'happy', ziggy: 'cheer', bolt: 'idle' }, fx: 'steam' },
        { who: 'bolt', en: 'Mmm, it is yummy!', cn: '嗯，真好吃！',
          face: { biscuit: 'happy', ziggy: 'happy', bolt: 'eat' }, fx: 'hearts' },
        { who: 'biscuit', en: 'Can I have an egg?', cn: '我可以要一个鸡蛋吗？',
          face: { biscuit: 'idle', ziggy: 'happy', bolt: 'happy' }, fx: 'none' },
        { who: 'ziggy', en: 'Sure! Here is your egg.', cn: '当然！这是你的鸡蛋。',
          face: { biscuit: 'happy', ziggy: 'cheer', bolt: 'happy' }, fx: 'sparkle' },
        { who: 'bolt', en: 'Thank you. I am full.', cn: '谢谢。我吃饱啦。',
          face: { biscuit: 'happy', ziggy: 'happy', bolt: 'cheer' }, fx: 'hearts' }
      ],
      chant: {
        title: 'Milk and Bread',
        cn: '牛奶面包歌',
        lines: [
          { en: 'Milk and bread, milk and bread.', cn: '牛奶和面包，牛奶和面包。', beats: 4 },
          { en: 'Yummy yummy, in my tummy!', cn: '真好吃，真好吃，吃到小肚子里！', beats: 4 },
          { en: 'Egg and juice, egg and juice.', cn: '鸡蛋和果汁，鸡蛋和果汁。', beats: 4 },
          { en: 'Thank you, thank you, I am full!', cn: '谢谢你，谢谢你，我吃饱啦！', beats: 4 }
        ]
      },
      words: [
        { w: 'milk', ipa: '/mɪlk/', cn: '牛奶' },
        { w: 'egg', ipa: '/eɡ/', cn: '鸡蛋' },
        { w: 'warm', ipa: '/wɔːm/', cn: '温暖的' },
        { w: 'full', ipa: '/fʊl/', cn: '吃饱的' }
      ]
    },
    {
      id: 'rescue',
      no: 3,
      scene: 'rescue',
      emoji: '🚨',
      title: 'Pups to the Rescue',
      cn: '小狗救援队出发',
      goal: '学会呼救、说"我能帮忙"和"真棒"',
      cast: ['ziggy', 'pip', 'biscuit'],
      lines: [
        { who: 'ziggy', en: 'Pups, come here! I need you.', cn: '小狗们，过来！我需要你们。',
          face: { ziggy: 'cheer', pip: 'happy', biscuit: 'happy' }, fx: 'speed' },
        { who: 'pip', en: 'I am small, but I am fast.', cn: '我个子小，但我跑得快。',
          face: { ziggy: 'happy', pip: 'cheer', biscuit: 'idle' }, fx: 'dust' },
        { who: 'biscuit', en: "I can help! Let's go!", cn: '我能帮忙！我们走！',
          face: { ziggy: 'happy', pip: 'cheer', biscuit: 'cheer' }, fx: 'speed' },
        { who: 'ziggy', en: 'Look! A cat is up there.', cn: '看！一只小猫在上面。',
          face: { ziggy: 'wow', pip: 'wow', biscuit: 'wow' }, fx: 'sparkle' },
        { who: 'pip', en: 'Do not worry. I can help.', cn: '别担心。我能帮忙。',
          face: { ziggy: 'idle', pip: 'idle', biscuit: 'happy' }, fx: 'none' },
        { who: 'biscuit', en: 'I got it! It is safe now.', cn: '我接到啦！现在安全了。',
          face: { ziggy: 'happy', pip: 'cheer', biscuit: 'cheer' }, fx: 'hearts' },
        { who: 'ziggy', en: 'Good job, team!', cn: '干得好，队员们！',
          face: { ziggy: 'cheer', pip: 'happy', biscuit: 'happy' }, fx: 'hearts' }
      ],
      chant: {
        title: 'Pups Can Help',
        cn: '小狗救援歌',
        lines: [
          { en: 'Pups, pups, we can help.', cn: '小狗小狗，我们会帮忙。', beats: 4 },
          { en: 'Run, run, run, fast and small.', cn: '跑跑跑，又快又小巧。', beats: 4 },
          { en: 'Up and down, in and out.', cn: '上上下下，进进出出。', beats: 4 },
          { en: 'Pups, pups, hooray hooray!', cn: '小狗小狗，好耶好耶！', beats: 4 }
        ]
      },
      words: [
        { w: 'help', ipa: '/help/', cn: '帮忙' },
        { w: 'fast', ipa: '/fɑːst/', cn: '快的' },
        { w: 'safe', ipa: '/seɪf/', cn: '安全的' },
        { w: 'team', ipa: '/tiːm/', cn: '队伍' }
      ]
    },
    {
      id: 'track',
      no: 4,
      scene: 'track',
      emoji: '🏁',
      title: 'Transform and Race',
      cn: '变形大赛',
      goal: '学会说快和慢、跳和推，还有"我们是好队伍"',
      cast: ['bolt', 'rush', 'tank'],
      lines: [
        { who: 'bolt', en: 'Ready, set, go!', cn: '各就各位，跑！',
          face: { bolt: 'cheer', rush: 'cheer', tank: 'happy' }, fx: 'speed' },
        { who: 'rush', en: 'I am the fastest car.', cn: '我是跑得最快的车。',
          face: { bolt: 'happy', rush: 'cheer', tank: 'idle' }, fx: 'dust' },
        { who: 'tank', en: 'I am strong, not fast.', cn: '我力气大，但跑不快。',
          face: { bolt: 'idle', rush: 'happy', tank: 'happy' }, fx: 'dust' },
        { who: 'bolt', en: 'Transform! Wheels to hands!', cn: '变形！轮子变手！',
          face: { bolt: 'cheer', rush: 'cheer', tank: 'cheer' }, fx: 'sparkle' },
        { who: 'rush', en: 'Wow! I can jump high!', cn: '哇！我能跳得很高！',
          face: { bolt: 'happy', rush: 'wow', tank: 'wow' }, fx: 'speed' },
        { who: 'tank', en: 'I can push this rock.', cn: '我能推动这块大石头。',
          face: { bolt: 'happy', rush: 'happy', tank: 'cheer' }, fx: 'dust' },
        { who: 'bolt', en: 'We are a good team.', cn: '我们是一个好团队。',
          face: { bolt: 'cheer', rush: 'happy', tank: 'happy' }, fx: 'hearts' }
      ],
      chant: {
        title: 'Zoom, Zoom, Zoom',
        cn: '冲冲冲歌',
        lines: [
          { en: 'Zoom, zoom, zoom, here we go.', cn: '冲呀冲呀冲，出发啦。', beats: 4 },
          { en: 'Fast and slow, fast and slow.', cn: '快快慢慢，快快慢慢。', beats: 4 },
          { en: 'Transform, transform, wheels to hands.', cn: '变形变形，轮子变小手。', beats: 4 },
          { en: 'Zoom, zoom, zoom, we are a team!', cn: '冲呀冲呀冲，我们是一队！', beats: 4 }
        ]
      },
      words: [
        { w: 'fast', ipa: '/fɑːst/', cn: '快的' },
        { w: 'slow', ipa: '/sləʊ/', cn: '慢的' },
        { w: 'push', ipa: '/pʊʃ/', cn: '推' },
        { w: 'jump', ipa: '/dʒʌmp/', cn: '跳' }
      ]
    },
    {
      id: 'forest',
      no: 5,
      scene: 'forest',
      emoji: '🌳',
      title: 'Forest Rescue',
      cn: '森林救援',
      goal: '认识小鸟，学会说安慰的话和"我们做到了"',
      cast: ['pip', 'ziggy', 'biscuit'],
      lines: [
        { who: 'pip', en: 'Look! A little bird.', cn: '看！一只小鸟。',
          face: { pip: 'wow', ziggy: 'idle', biscuit: 'happy' }, fx: 'sparkle' },
        { who: 'ziggy', en: 'Its wing is hurt.', cn: '它的翅膀受伤了。',
          face: { pip: 'idle', ziggy: 'wow', biscuit: 'wow' }, fx: 'none' },
        { who: 'biscuit', en: 'Do not cry, little bird.', cn: '别哭，小鸟。',
          face: { pip: 'idle', ziggy: 'idle', biscuit: 'idle' }, fx: 'hearts' },
        { who: 'pip', en: 'We can help you.', cn: '我们能帮你。',
          face: { pip: 'cheer', ziggy: 'happy', biscuit: 'happy' }, fx: 'sparkle' },
        { who: 'ziggy', en: 'Up we go, up we go.', cn: '我们上去，我们上去。',
          face: { pip: 'happy', ziggy: 'cheer', biscuit: 'happy' }, fx: 'sunrise' },
        { who: 'biscuit', en: 'It can fly now!', cn: '它能飞啦！',
          face: { pip: 'wow', ziggy: 'wow', biscuit: 'cheer' }, fx: 'sparkle' },
        { who: 'pip', en: 'Hooray! We did it!', cn: '好耶！我们做到了！',
          face: { pip: 'cheer', ziggy: 'cheer', biscuit: 'cheer' }, fx: 'hearts' }
      ],
      chant: {
        title: 'Little Bird, Fly',
        cn: '小鸟飞呀飞',
        lines: [
          { en: 'Little bird, little bird, do not cry.', cn: '小鸟小鸟，不要哭。', beats: 4 },
          { en: 'We can help, we can try.', cn: '我们来帮忙，我们来试试。', beats: 4 },
          { en: 'Up, up, up to the sky.', cn: '往上往上，飞到天上。', beats: 4 },
          { en: 'Fly, fly, fly, goodbye!', cn: '飞呀飞呀飞，再见啦！', beats: 4 }
        ]
      },
      words: [
        { w: 'bird', ipa: '/bɜːd/', cn: '小鸟' },
        { w: 'wing', ipa: '/wɪŋ/', cn: '翅膀' },
        { w: 'hurt', ipa: '/hɜːt/', cn: '受伤' },
        { w: 'fly', ipa: '/flaɪ/', cn: '飞' }
      ]
    },
    {
      id: 'night',
      no: 6,
      scene: 'night',
      emoji: '🌙',
      title: 'Good Night, Garage',
      cn: '车库晚安',
      goal: '学会说晚安、表达喜欢和期待明天',
      cast: ['bolt', 'rush', 'pip'],
      lines: [
        { who: 'bolt', en: 'It is time to sleep.', cn: '该睡觉啦。',
          face: { bolt: 'sleep', rush: 'idle', pip: 'idle' }, fx: 'stars' },
        { who: 'rush', en: 'The moon is up.', cn: '月亮升起来了。',
          face: { bolt: 'sleep', rush: 'happy', pip: 'idle' }, fx: 'stars' },
        { who: 'pip', en: 'The stars are so pretty.', cn: '星星真漂亮。',
          face: { bolt: 'idle', rush: 'happy', pip: 'wow' }, fx: 'stars' },
        { who: 'bolt', en: 'Good night, little ones.', cn: '晚安，小家伙们。',
          face: { bolt: 'happy', rush: 'idle', pip: 'happy' }, fx: 'zzz' },
        { who: 'rush', en: 'Good night, Bolt.', cn: '晚安，博特。',
          face: { bolt: 'happy', rush: 'happy', pip: 'idle' }, fx: 'zzz' },
        { who: 'pip', en: 'Sweet dreams, everyone.', cn: '大家做个好梦。',
          face: { bolt: 'sleep', rush: 'sleep', pip: 'happy' }, fx: 'zzz' },
        { who: 'bolt', en: 'See you tomorrow!', cn: '明天见！',
          face: { bolt: 'sleep', rush: 'sleep', pip: 'sleep' }, fx: 'hearts' }
      ],
      chant: {
        title: 'Good Night, Sweet Dreams',
        cn: '晚安歌',
        lines: [
          { en: 'Good night, good night, the moon is bright.', cn: '晚安晚安，月亮亮亮的。', beats: 4 },
          { en: 'Sleep so tight, sleep so tight.', cn: '睡得香香的，睡得香香的。', beats: 4 },
          { en: 'Close your eyes, close your eyes.', cn: '闭上眼睛，闭上眼睛。', beats: 4 },
          { en: 'Sweet dreams, sweet dreams, till sunrise!', cn: '甜甜的梦，一直到太阳出来！', beats: 4 }
        ]
      },
      words: [
        { w: 'moon', ipa: '/muːn/', cn: '月亮' },
        { w: 'star', ipa: '/stɑː/', cn: '星星' },
        { w: 'sleep', ipa: '/sliːp/', cn: '睡觉' },
        { w: 'dream', ipa: '/driːm/', cn: '梦' }
      ]
    }
  ],
  speakers: {
    bolt: { name: '博特', en: 'Bolt', color: '#FF6B5B' },
    rush: { name: '锐士', en: 'Rush', color: '#4DA3FF' },
    tank: { name: '坦克', en: 'Tank', color: '#FFC042' },
    ziggy: { name: '齐格', en: 'Ziggy', color: '#5BC8FF' },
    biscuit: { name: '饼干', en: 'Biscuit', color: '#FFA24C' },
    pip: { name: '皮皮', en: 'Pip', color: '#63D9A0' }
  }
};
