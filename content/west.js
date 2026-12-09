// 原文保留原典或注明版本的译文。转述及对话中的发言人见 source。
const WEST_TEXTS = [
  {
    "id": "plato",
    "name": "柏拉图",
    "latin": "Plato",
    "quote": "在这些囚徒看来，真实无非就是那些人造物的影子。",
    "original": "To them, I said, the truth would be literally nothing but the shadows of the images.",
    "source": "《理想国》第七卷，515c，苏格拉底论洞穴囚徒",
    "url": "https://classics.mit.edu/Plato/republic.8.vii.html",
    "translation": "据乔伊特英译节译"
  },
  {
    "id": "descartes",
    "name": "笛卡尔",
    "latin": "René Descartes",
    "quote": "我们没有可靠的标志，能把清醒和睡梦清楚地区分开。",
    "original": "il n’y a point d’indices certains par où l’on puisse distinguer nettement la veille d’avec le sommeil",
    "source": "《第一哲学沉思集》第一沉思，梦的论证",
    "url": "https://fr.wikisource.org/wiki/M%C3%A9ditations_m%C3%A9taphysiques/M%C3%A9ditation_premi%C3%A8re",
    "translation": "据法文版节译"
  },
  {
    "id": "epicurus",
    "name": "伊壁鸠鲁",
    "latin": "Epicurus",
    "quote": "面包和水送到饥饿的人嘴边，也能带来最大的快乐。",
    "original": "bread and water confer the highest possible pleasure when they are brought to hungry lips.",
    "source": "《致美诺伊克斯书》，见第欧根尼·拉尔修《名哲言行录》X.131",
    "url": "https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0004.tlg001.perseus-eng2%3A10.1/",
    "translation": "据希克斯英译节译"
  },
  {
    "id": "diogenes",
    "name": "第欧根尼",
    "latin": "Diogenes of Sinope",
    "quote": "请往旁边挪一点，你挡住我的阳光了。",
    "original": "stand a little out of my sun.",
    "source": "普鲁塔克《亚历山大传》14.4，记第欧根尼答亚历山大",
    "url": "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Lives/Alexander%2A/3.html#14",
    "translation": "据佩林英译转译"
  },
  {
    "id": "socrates",
    "name": "苏格拉底",
    "latin": "Socrates",
    "quote": "未经省察的生活，不值得人去过。",
    "original": "ὁ δὲ ἀνεξέταστος βίος οὐ βιωτὸς ἀνθρώπῳ",
    "source": "柏拉图《申辩篇》38a，苏格拉底的申辩",
    "url": "https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0059.tlg002.perseus-grc2%3A38/",
    "translation": "据古希腊文节译"
  },
  {
    "id": "aristotle",
    "name": "亚里士多德",
    "latin": "Aristotle",
    "quote": "所有人天生都渴望求知。",
    "original": "All men by nature desire to know.",
    "source": "《形而上学》第一卷第一章，980a21",
    "url": "https://classics.mit.edu/Aristotle/metaphysics.1.i.html",
    "translation": "据罗斯英译转译"
  },
  {
    "id": "heraclitus",
    "name": "赫拉克利特",
    "latin": "Heraclitus",
    "quote": "自然喜欢隐藏自己。",
    "original": "Nature loves to hide.",
    "source": "残篇 DK 22 B123，忒弥斯提乌斯《演说》5.69b 引录",
    "url": "https://en.wikisource.org/wiki/Page%3AEarly_Greek_philosophy_by_John_Burnet%2C_3rd_edition%2C_1920.djvu/147",
    "translation": "据伯内特英译转译"
  },
  {
    "id": "parmenides",
    "name": "巴门尼德",
    "latin": "Parmenides",
    "quote": "思想与存在是同一回事。",
    "original": "τὸ γὰρ αὐτὸ νοεῖν ἐστίν τε καὶ εἶναι.",
    "source": "《论自然》残篇 DK 28 B3",
    "url": "https://lexundria.com/parm_frag/1-19/grk",
    "translation": "据古希腊文直译"
  },
  {
    "id": "xenophanes",
    "name": "色诺芬尼",
    "latin": "Xenophanes",
    "quote": "凡人以为神也像他们一样出生，穿同样的衣服，有同样的声音和模样。",
    "original": "But mortals deem that the gods are begotten as they are, and have clothes like theirs, and voice and form.",
    "source": "残篇 DK 21 B14，亚历山大的克莱门《杂学集》引录",
    "url": "https://en.wikisource.org/wiki/Fragments_of_Xenophanes",
    "translation": "据伯内特英译转译"
  },
  {
    "id": "empedocles",
    "name": "恩培多克勒",
    "latin": "Empedocles",
    "quote": "我们凭爱看见爱，凭痛切的恨看见恨。",
    "original": "By love do we see Love, and Hate by grievous hate.",
    "source": "残篇 DK 31 B109，见亚里士多德《论灵魂》I.2",
    "url": "https://sourcebooks.web.fordham.edu/ancient/empedocles-fragments.asp",
    "translation": "据伯内特英译转译"
  },
  {
    "id": "anaxagoras",
    "name": "阿那克萨戈拉",
    "latin": "Anaxagoras",
    "quote": "万物原本混在一起，在数目上和细小程度上都没有限度。",
    "original": "All things were together, infinite both in number and in smallness",
    "source": "《论自然》开篇，残篇 DK 59 B1",
    "url": "https://en.wikisource.org/wiki/Fragments_of_Anaxagoras",
    "translation": "据伯内特英译节译"
  },
  {
    "id": "democritus",
    "name": "德谟克利特",
    "latin": "Democritus",
    "quote": "颜色出于惯常看法，实际上只有原子与虚空。",
    "original": "νόμῳ χροιή· ἐτεῇ δὲ ἄτομα καὶ κενόν.",
    "source": "残篇 DK 68 B9，塞克斯都·恩披里柯《反学者》VII.135 引录",
    "url": "https://eulogikon.org/works/sextus-empiricus-against-mathematicians-book-7-qou-aaa",
    "translation": "据古希腊文节译"
  },
  {
    "id": "protagoras",
    "name": "普罗泰戈拉",
    "latin": "Protagoras",
    "quote": "人是万物的尺度。",
    "original": "Man, he says, is the measure of all things",
    "source": "柏拉图《泰阿泰德篇》152a，苏格拉底转述普罗泰戈拉",
    "url": "https://classics.mit.edu/Plato/theatu.html",
    "translation": "据乔伊特英译节译"
  },
  {
    "id": "thales",
    "name": "泰勒斯",
    "latin": "Thales",
    "quote": "万物之中都充满了神。",
    "original": "all things are full of gods.",
    "source": "亚里士多德《论灵魂》I.5，411a，转述泰勒斯",
    "url": "https://classics.mit.edu/Aristotle/soul.1.i.html",
    "translation": "据史密斯英译节译"
  },
  {
    "id": "anaximander",
    "name": "阿那克西曼德",
    "latin": "Anaximander",
    "quote": "万物依照时间的秩序，为彼此间的不义作出赔偿与补偿。",
    "original": "they make reparation and satisfaction to one another for their injustice according to the ordering of time",
    "source": "残篇 DK 12 B1，辛普利基乌斯《亚里士多德〈物理学〉注》24.13 以下",
    "url": "https://en.wikisource.org/wiki/Page%3AEarly_Greek_philosophy_by_John_Burnet%2C_3rd_edition%2C_1920.djvu/66",
    "translation": "据伯内特英译节译"
  },
  {
    "id": "lucretius",
    "name": "卢克莱修",
    "latin": "Lucretius",
    "quote": "神力从来不能从虚无中生出任何东西。",
    "original": "nullam rem e nihilo gigni divinitus umquam.",
    "source": "《物性论》第一卷，第150行",
    "url": "https://beta.perseus.tufts.edu/urn%3Acts%3AlatinLit%3Aphi0550.phi001.perseus-lat1/",
    "translation": "据拉丁文直译"
  },
  {
    "id": "epictetus",
    "name": "爱比克泰德",
    "latin": "Epictetus",
    "quote": "有些事情由我们掌握，有些事情由不得我们。",
    "original": "Some things are in our control and others not.",
    "source": "《手册》第1节，阿里安编录",
    "url": "https://classics.mit.edu/Epictetus/epicench.html",
    "translation": "据伊丽莎白·卡特英译转译"
  },
  {
    "id": "seneca",
    "name": "塞涅卡",
    "latin": "Seneca",
    "quote": "拥有得少并不使人贫穷，渴求更多才使人贫穷。",
    "original": "It is not the man who has too little, but the man who craves more, that is poor.",
    "source": "《致卢基利乌斯道德书简》第2封第6节",
    "url": "https://en.wikisource.org/wiki/Moral_letters_to_Lucilius/Letter_2",
    "translation": "据古默尔英译转译"
  },
  {
    "id": "marcus",
    "name": "马可·奥勒留",
    "latin": "Marcus Aurelius",
    "quote": "最好的报复，就是别让自己变得和作恶者一样。",
    "original": "The best way of avenging thyself is not to become like the wrong doer.",
    "source": "《沉思录》VI.6",
    "url": "https://classics.mit.edu/Antoninus/meditations.6.six.html",
    "translation": "据乔治·朗英译转译"
  },
  {
    "id": "cicero",
    "name": "西塞罗",
    "latin": "Marcus Tullius Cicero",
    "quote": "哲学就是对心灵的耕作。",
    "original": "Cultura autem animi philosophia est.",
    "source": "《图斯库卢姆谈话录》II.5.13",
    "url": "https://www.latin.it/autore/cicerone/rhetorica/tusculanae_disputationes/%2102%21liber_secundus/013.lat",
    "translation": "据拉丁文节译"
  },
  {
    "id": "plotinus",
    "name": "普罗提诺",
    "latin": "Plotinus",
    "quote": "永远别停下对自己这尊雕像的雕琢。",
    "original": "never cease chiselling your statue",
    "source": "《九章集》I.6《论美》第9节",
    "url": "https://persweb.wabash.edu/facstaff/helmang/phi220txtbrwsr/Plotinus/ennead1/enneads1-6.html",
    "translation": "据麦肯纳英译节译"
  },
  {
    "id": "augustine",
    "name": "奥古斯丁",
    "latin": "Augustine of Hippo",
    "quote": "我们的心不得安宁，直到在你那里安息。",
    "original": "our hearts are restless till they find rest in Thee.",
    "source": "《忏悔录》I.1.1，向上帝的祷告",
    "url": "https://press.vatican.va/spirit/documents/spirit_20020821_agostino_en.html",
    "translation": "据所引公版英译节译"
  },
  {
    "id": "boethius",
    "name": "波爱修斯",
    "latin": "Boethius",
    "quote": "由此可见，幸福就是一切善汇聚而成的圆满状态。",
    "original": "Liquet igitur esse beatitudinem statum bonorum omnium congregatione perfectum.",
    "source": "《哲学的慰藉》第三卷，散文第2篇，“哲学”之言",
    "url": "https://scholathomistica.com/works/boethius-consolation-of-philosophy?sec=4230",
    "translation": "据拉丁文直译"
  },
  {
    "id": "aquinas",
    "name": "托马斯·阿奎那",
    "latin": "Thomas Aquinas",
    "quote": "恩典使本性臻于完善，并不摧毁本性。",
    "original": "grace does not destroy nature but perfects it",
    "source": "《神学大全》第一集，第1题第8条，答异议二",
    "url": "https://www.newadvent.org/summa/1001.htm#article8",
    "translation": "据英格兰道明会英译节译"
  },
  {
    "id": "anselm",
    "name": "安瑟伦",
    "latin": "Anselm of Canterbury",
    "quote": "我并非为了相信才求理解，我相信，是为了理解。",
    "original": "For I do not seek to understand that I may believe, but I believe in order to understand.",
    "source": "《宣讲篇》第1章",
    "url": "https://sourcebooks.web.fordham.edu/basis/anselm-proslogium.asp",
    "translation": "据迪恩英译转译"
  },
  {
    "id": "maimonides",
    "name": "迈蒙尼德",
    "latin": "Moses Maimonides",
    "quote": "真理不论出自何处，都应当接受。",
    "original": "one should accept the truth from whatever source it proceeds.",
    "source": "《论伦理的八章》导言",
    "url": "https://www.sefaria.org/Eight_Chapters%2C_Introduction.1?lang=en&with=About",
    "translation": "据戈尔芬克尔英译节译"
  },
  {
    "id": "ibnkhaldun",
    "name": "伊本·赫勒敦",
    "latin": "Ibn Khaldūn",
    "quote": "人类必须结成社会。",
    "original": "الاجتماع الإنساني ضروري",
    "source": "《历史绪论》第一编第一章，第一项前论",
    "url": "https://ar.wikisource.org/wiki/%D9%85%D9%82%D8%AF%D9%85%D8%A9_%D8%A7%D8%A8%D9%86_%D8%AE%D9%84%D8%AF%D9%88%D9%86/%D8%A7%D9%84%D8%A8%D8%A7%D8%A8_%D8%A7%D9%84%D8%A3%D9%88%D9%84_%D9%85%D9%86_%D8%A7%D9%84%D9%83%D8%AA%D8%A7%D8%A8_%D8%A7%D9%84%D8%A3%D9%88%D9%84_%D9%81%D9%8A_%D8%A7%D9%84%D8%B9%D9%85%D8%B1%D8%A7%D9%86_%D8%A7%D9%84%D8%A8%D8%B4%D8%B1%D9%8A_%D8%B9%D9%84%D9%89_%D8%A7%D9%84%D8%AC%D9%85%D9%84%D8%A9",
    "translation": "据阿拉伯文直译"
  },
  {
    "id": "ghazali",
    "name": "安萨里",
    "latin": "Abū Ḥāmid al-Ghazālī",
    "quote": "认识自己，是认识真主的钥匙。",
    "original": "Knowledge of self is the key to the knowledge of God",
    "source": "《幸福的炼金术》第1章《认识自我》",
    "url": "https://sufism.critstudies.calarts.edu/knowledge_of_the_self_%28haqq.com%29.pdf#page=1",
    "translation": "据克劳德·菲尔德英译节译"
  },
  {
    "id": "montaigne",
    "name": "蒙田",
    "latin": "Michel de Montaigne",
    "quote": "每个人身上都带着人类处境的完整形态。",
    "original": "chaque homme porte la forme entiere de l’humaine condition.",
    "source": "《随笔集》第三卷第2章《论悔恨》",
    "url": "https://fr.wikisource.org/wiki/Page%3AMontaigne_-_Essais%2C_%C3%89d_de_Bordeaux%2C_3.djvu/15",
    "translation": "据法文节译"
  },
  {
    "id": "machiavelli",
    "name": "马基雅维利",
    "latin": "Niccolò Machiavelli",
    "quote": "若畏惧与爱戴只能得到一样，让人畏惧要安全得多。",
    "original": "it is much safer to be feared than loved, when, of the two, either must be dispensed with.",
    "source": "《君主论》第17章",
    "url": "https://www.gutenberg.org/files/1232/1232-h/1232-h.htm",
    "translation": "据马里奥特英译节译"
  },
  {
    "id": "bacon",
    "name": "培根",
    "latin": "Francis Bacon",
    "quote": "要指挥自然，就得服从自然。",
    "original": "Nature to be commanded must be obeyed",
    "source": "《新工具》第一卷，格言第3条",
    "url": "https://en.wikisource.org/wiki/Novum_Organum/Book_I_%28Spedding%29",
    "translation": "据斯佩丁等人英译节译"
  },
  {
    "id": "hobbes",
    "name": "霍布斯",
    "latin": "Thomas Hobbes",
    "quote": "人的生活孤独、贫困、肮脏、野蛮而短促。",
    "original": "And the life of man, solitary, poore, nasty, brutish, and short.",
    "source": "《利维坦》第13章，论缺少公共权力时的处境",
    "url": "https://en.wikisource.org/wiki/Leviathan_%281651%29/Chapter_13",
    "translation": "据英文原文节译"
  },
  {
    "id": "locke",
    "name": "洛克",
    "latin": "John Locke",
    "quote": "我们的一切知识都以经验为基础，最终也都源自经验。",
    "original": "To this I answer, in one word, from EXPERIENCE. In that all our knowledge is founded, and from that it ultimately derives itself.",
    "source": "《人类理解论》第二卷第1章第2节",
    "url": "https://constitutioncenter.org/the-constitution/historic-document-library/detail/john-lockean-essay-concerning-human-understanding-1690",
    "translation": "据英文原文节译"
  },
  {
    "id": "spinoza",
    "name": "斯宾诺莎",
    "latin": "Baruch Spinoza",
    "quote": "一切卓越的事物有多罕见，就有多难得。",
    "original": "But all things excellent are as difficult as they are rare.",
    "source": "《伦理学》第五部，命题42附释末句",
    "url": "https://www.gutenberg.org/cache/epub/3800/pg3800-images.html",
    "translation": "据埃尔维斯英译转译"
  },
  {
    "id": "leibniz",
    "name": "莱布尼茨",
    "latin": "Gottfried Wilhelm Leibniz",
    "quote": "单子没有窗户，任何东西都不能从中进出。",
    "original": "Les Monades n'ont point de fenêtres par lesquelles quelque chose y puisse entrer ou sortir.",
    "source": "《单子论》第7节",
    "url": "https://athena.unige.ch/athena/leibniz/leibniz-monadologie.html",
    "translation": "据法文直译"
  },
  {
    "id": "pascal",
    "name": "帕斯卡",
    "latin": "Blaise Pascal",
    "quote": "心自有它的理由，是理性所不知的。",
    "original": "Le cœur a ses raisons, que la raison ne connaît point",
    "source": "《思想录》布伦施维格编次第277则",
    "url": "https://fr.wikisource.org/wiki/Pens%C3%A9es_%28Pascal%2C_%C3%A9d._Brunschvicg%29/Pens%C3%A9es/Section_IV",
    "translation": "据法文节译"
  },
  {
    "id": "berkeley",
    "name": "贝克莱",
    "latin": "George Berkeley",
    "quote": "这些可感事物的存在，就在于被感知。",
    "original": "Their esse is percipi",
    "source": "《人类知识原理论》正文第3节",
    "url": "https://www.gutenberg.org/cache/epub/4723/pg4723-images",
    "translation": "据英文原文及其中拉丁文节译"
  },
  {
    "id": "hume",
    "name": "休谟",
    "latin": "David Hume",
    "quote": "理性是、也只应当是激情的奴仆。",
    "original": "Reason is, and ought only to be the slave of the passions",
    "source": "《人性论》第二卷第三部第3节第4段",
    "url": "https://davidhume.org/texts/t/2/3/3",
    "translation": "据英文原文节译"
  },
  {
    "id": "rousseau",
    "name": "卢梭",
    "latin": "Jean-Jacques Rousseau",
    "quote": "人生而自由，却处处身戴枷锁。",
    "original": "L’homme est né libre, & par-tout il est dans les fers.",
    "source": "《社会契约论》第一卷第1章",
    "url": "https://fr.wikisource.org/wiki/Du_contrat_social/%C3%89dition_1762/Livre_I/Chapitre_1",
    "translation": "据法文直译"
  },
  {
    "id": "kant",
    "name": "康德",
    "latin": "Immanuel Kant",
    "quote": "要有勇气运用你自己的理智！",
    "original": "Habe Muth dich deines eigenen Verstandes zu bedienen!",
    "source": "《答复这个问题：什么是启蒙？》首段",
    "url": "https://de.wikisource.org/wiki/Beantwortung_der_Frage%3A_Was_ist_Aufkl%C3%A4rung%3F",
    "translation": "据德文直译"
  },
  {
    "id": "hegel",
    "name": "黑格尔",
    "latin": "G. W. F. Hegel",
    "quote": "密涅瓦的猫头鹰，要到暮色降临才开始飞翔。",
    "original": "die Eule der Minerva beginnt erst mit der einbrechenden Dämmerung ihren Flug.",
    "source": "《法哲学原理》序言末段",
    "url": "https://hegel-system.de/de/werke/07/07-01.htm",
    "translation": "据德文节译"
  },
  {
    "id": "schopenhauer",
    "name": "叔本华",
    "latin": "Arthur Schopenhauer",
    "quote": "世界是我的表象。",
    "original": "Die Welt ist meine Vorstellung",
    "source": "《作为意志和表象的世界》第一卷第一篇第1节",
    "url": "https://projekt-gutenberg.org/authors/arthur-schopenhauer/books/die-welt-als-wille-und-vorstellung-band-i/chapter/3/",
    "translation": "据德文节译"
  },
  {
    "id": "nietzsche",
    "name": "尼采",
    "latin": "Friedrich Nietzsche",
    "quote": "没能杀死我的，使我更强。",
    "original": "Was mich nicht umbringt, macht mich stärker.",
    "source": "《偶像的黄昏》“格言与箭”第8则",
    "url": "https://projekt-gutenberg.org/authors/friedrich-wilhelm-nietzsche/books/goetzen-daemmerung/chapter/3/?gl_reading_mode=1",
    "translation": "据德文直译"
  },
  {
    "id": "marx",
    "name": "马克思",
    "latin": "Karl Marx",
    "quote": "哲学家们只是用不同的方式解释了世界，问题在于改变世界。",
    "original": "Die Philosophen haben die Welt nur verschieden interpretiert, es kömmt drauf an, sie zu verändern.",
    "source": "《关于费尔巴哈的提纲》第11条，1845年手稿",
    "url": "https://www.marxists.org/deutsch/archiv/marx-engels/1845/thesen/thesfeue-or.htm",
    "translation": "据德文手稿版直译"
  },
  {
    "id": "engels",
    "name": "恩格斯",
    "latin": "Friedrich Engels",
    "quote": "所谓意志自由，就是能在了解事情的基础上作出决定。",
    "original": "Freiheit des Willens heißt daher nichts andres als die Fähigkeit, mit Sachkenntnis entscheiden zu können.",
    "source": "《反杜林论》第一编第11章《自由和必然》",
    "url": "https://www.hoegelbianca.net/archiv/marx_engels/anti/me20_032.htm",
    "translation": "据德文直译"
  },
  {
    "id": "wollstonecraft",
    "name": "玛丽·沃斯通克拉夫特",
    "latin": "Mary Wollstonecraft",
    "quote": "我希望女人掌握的是她们自己，而不是男人。",
    "original": "I do not wish them to have power over men; but over themselves.",
    "source": "《女权辩护》第4章",
    "url": "https://oll-resources.s3.us-east-2.amazonaws.com/oll3/store/titles/126/Wollstonecraft_0730_EBk_v6.0.pdf#page=53",
    "translation": "据英文原文译"
  },
  {
    "id": "mill",
    "name": "约翰·斯图亚特·密尔",
    "latin": "John Stuart Mill",
    "quote": "对自己的身体和心灵，每个人都是主权者。",
    "original": "Over himself, over his own body and mind, the individual is sovereign.",
    "source": "《论自由》第1章",
    "url": "https://physics.nyu.edu/faculty/sokal/Mill_On_Liberty.pdf#page=13",
    "translation": "据英文原文直译"
  },
  {
    "id": "bentham",
    "name": "边沁",
    "latin": "Jeremy Bentham",
    "quote": "自然把人类置于痛苦与快乐这两位君主的统治之下。",
    "original": "Nature has placed mankind under the governance of two sovereign masters, pain and pleasure.",
    "source": "《道德与立法原理导论》第1章第1节",
    "url": "https://dev.oll.libertyfund.org/titles/bentham-an-introduction-to-the-principles-of-morals-and-legislation/read",
    "translation": "据英文原文直译"
  },
  {
    "id": "emerson",
    "name": "爱默生",
    "latin": "Ralph Waldo Emerson",
    "quote": "相信你自己，每一颗心都会随这根铁弦振动。",
    "original": "Trust thyself: every heart vibrates to that iron string.",
    "source": "《论文集》第一辑《论自立》",
    "url": "https://www.gutenberg.org/files/2944/2944-h/2944-h.htm",
    "translation": "据英文原文直译"
  },
  {
    "id": "thoreau",
    "name": "梭罗",
    "latin": "Henry David Thoreau",
    "quote": "我们的生命被琐事一点点耗掉了。",
    "original": "Our life is frittered away by detail.",
    "source": "《瓦尔登湖》“我生活的地方，我为何而活”",
    "url": "https://www.gutenberg.org/cache/epub/205/pg205-images.html",
    "translation": "据英文原文直译"
  },
  {
    "id": "james",
    "name": "威廉·詹姆斯",
    "latin": "William James",
    "quote": "我的经验，就是我愿意去注意的东西。",
    "original": "My experience is what I agree to attend to.",
    "source": "《心理学原理》第一卷第11章《注意》",
    "url": "https://psychclassics.yorku.ca/James/Principles/prin11",
    "translation": "据英文原文直译"
  },
  {
    "id": "peirce",
    "name": "皮尔士",
    "latin": "Charles S. Peirce",
    "quote": "怀疑让人不安，促使人努力形成信念。",
    "original": "The irritation of doubt causes a struggle to attain a state of belief.",
    "source": "《信念的确定》第四节，1877年",
    "url": "https://peirce.org/writings/p107.html",
    "translation": "据英文原文直译"
  },
  {
    "id": "dubois",
    "name": "杜波依斯",
    "latin": "W. E. B. Du Bois",
    "quote": "二十世纪的问题，是肤色界线的问题。",
    "original": "the problem of the Twentieth Century is the problem of the color line.",
    "source": "《黑人的灵魂》卷首前言",
    "url": "https://www.gutenberg.org/files/408/408-h/408-h.htm",
    "translation": "据英文原文节译"
  },
  {
    "id": "douglass",
    "name": "弗雷德里克·道格拉斯",
    "latin": "Frederick Douglass",
    "quote": "没人提出要求，权力就什么也不会让出。",
    "original": "Power concedes nothing without a demand.",
    "source": "《西印度群岛的解放》演说，1857年8月3日，初印本第22页",
    "url": "https://www.libraryweb.org/~digitized/books/Two_Speeches_by_Frederick_Douglass.pdf#page=24",
    "translation": "据英文原文直译"
  },
  {
    "id": "cavendish",
    "name": "玛格丽特·卡文迪什",
    "latin": "Margaret Cavendish",
    "quote": "如果自然没有自知、没有自身的生命，也没有感知，它就会陷入混乱。",
    "original": "If Nature were not Self-knowing, Self-living, and also Perceptive, she would run into Confusion",
    "source": "《自然哲学原理》第一部第8章《论自然的知识与感知》",
    "url": "https://www.gutenberg.org/files/58404/58404-h/58404-h.htm",
    "translation": "据英文原文节译"
  },
  {
    "id": "astell",
    "name": "玛丽·阿斯特尔",
    "latin": "Mary Astell",
    "quote": "假如所有男人都生而自由，为什么所有女人却生而为奴？",
    "original": "If all Men are born Free, how is it that all Women are born Slaves?",
    "source": "《关于婚姻的一些思考》1706年第三版序言",
    "url": "https://www.gutenberg.org/files/61143/old/61143-h/61143-h.htm",
    "translation": "据英文原文直译"
  },
  {
    "id": "kierkegaard",
    "name": "克尔凯郭尔",
    "latin": "Søren Kierkegaard",
    "quote": "人生要回望才得以理解，可人们忘了，生活必须向前过。",
    "original": "at Livet maa forstaaes baglænds. Men derover glemmer man den anden Sætning, at det maa leves forlænds.",
    "source": "《日记》JJ:167，1843年",
    "url": "https://teol.ku.dk/skc/om-soeren-kierkegaard/soeren-kierkegaard-citater/",
    "translation": "据丹麦文节译"
  },
  {
    "id": "russell",
    "name": "罗素",
    "latin": "Bertrand Russell",
    "quote": "哲学的价值，很大程度上恰恰要在它的不确定性中去寻找。",
    "original": "The value of philosophy is, in fact, to be sought largely in its very uncertainty.",
    "source": "《哲学问题》第15章《哲学的价值》",
    "url": "https://americanliterature.com/author/bertrand-russell/book/the-problems-of-philosophy/chapter-xv-the-value-of-philosophy",
    "translation": "据英文原文直译"
  },
  {
    "id": "wittgenstein",
    "name": "维特根斯坦",
    "latin": "Ludwig Wittgenstein",
    "quote": "对于不可言说的，我们必须保持沉默。",
    "original": "Wovon man nicht sprechen kann, darüber muss man schweigen.",
    "source": "《逻辑哲学论》命题7",
    "url": "https://archive.compart.uni-bremen.de/2014/website/fileadmin/media/lernen/WittgensteinTractatus.pdf#page=164",
    "translation": "据德文直译"
  },
  {
    "id": "bergson",
    "name": "柏格森",
    "latin": "Henri Bergson",
    "quote": "对有意识的存在者来说，存在就是变化，变化就是成熟，成熟就是无休止地创造自己。",
    "original": "pour un être conscient, exister consiste à changer, changer à se mûrir, se mûrir à se créer indéfiniment soi-même.",
    "source": "《创造进化论》第1章",
    "url": "https://fr.wikisource.org/wiki/Page%3ABergson_-_L%E2%80%99%C3%89volution_cr%C3%A9atrice.djvu/26",
    "translation": "据法文节译"
  }
];

if (typeof module !== 'undefined') module.exports = WEST_TEXTS;
