const EAST_TEXTS = [
  {
    id: "kongzi",
    name: "孔子",
    latin: "Kongzi",
    quote: "知之为知之，不知为不知，是知也。",
    source: "《论语·为政》第十七章",
    url: "https://zh.wikisource.org/zh-hant/論語/為政第二"
  },
  {
    id: "laozi",
    name: "老子",
    latin: "Laozi",
    quote: "知人者智，自知者明。",
    source: "《道德经》第三十三章",
    url: "https://ctext.org/dao-de-jing"
  },
  {
    id: "mozi",
    name: "墨子",
    latin: "Mozi",
    quote: "视人之国若视其国，视人之家若视其家，视人之身若视其身。",
    source: "《墨子·兼爱中》",
    url: "https://zh.wikisource.org/zh-hant/墨子/兼愛中"
  },
  {
    id: "zhuangzi",
    name: "庄子",
    latin: "Zhuangzi",
    quote: "天地与我并生，而万物与我为一。",
    source: "《庄子·齐物论》",
    url: "https://ctext.org/zhuangzi/adjustment-of-controversies/zh"
  },
  {
    id: "mengzi",
    name: "孟子",
    latin: "Mengzi",
    quote: "人皆有不忍人之心。",
    source: "《孟子·公孙丑上》第六章",
    url: "https://ctext.org/mengzi/gong-sun-chou-i/zh"
  },
  {
    id: "xunzi",
    name: "荀子",
    latin: "Xunzi",
    quote: "天行有常，不为尧存，不为桀亡。",
    source: "《荀子·天论》",
    url: "https://zh.wikisource.org/zh-hant/荀子/天論篇"
  },
  {
    id: "hanfei",
    name: "韩非",
    latin: "Han Fei",
    quote: "是以圣人不期修古，不法常可，论世之事，因为之备。",
    source: "《韩非子·五蠹》",
    url: "https://zh.wikisource.org/zh-hans/五蠹"
  },
  {
    id: "gongsunlong",
    name: "公孙龙",
    latin: "Gongsun Long",
    quote: "马者，所以命形也；白者，所以命色也；命色者，非命形也。",
    source: "《公孙龙子·白马论》",
    url: "https://zh.wikisource.org/zh-hant/公孫龍子/2"
  },
  {
    id: "sunwu",
    name: "孙武",
    latin: "Sun Wu",
    quote: "知彼知己，百战不殆。",
    source: "《孙子兵法·谋攻》",
    url: "https://zh.wikisource.org/zh/孫子兵法"
  },
  {
    id: "dongzhongshu",
    name: "董仲舒",
    latin: "Dong Zhongshu",
    quote: "正其谊不谋其利，明其道不计其功。",
    source: "《汉书》卷五十六《董仲舒传》，答江都易王",
    url: "https://zh.wikisource.org/zh/漢書/卷056"
  },
  {
    id: "yangxiong",
    name: "扬雄",
    latin: "Yang Xiong",
    quote: "学者，所以修性也。",
    source: "《法言·学行》",
    url: "https://www.shidianguji.com/book/HY6461/chapter/1l7iztv33125u"
  },
  {
    id: "wangchong",
    name: "王充",
    latin: "Wang Chong",
    quote: "夫贤圣下笔造文，用意详审，尚未可谓尽得实，况仓卒吐言，安能皆是？",
    source: "《论衡·问孔》",
    url: "https://zh.wikisource.org/zh-hant/論衡/28"
  },
  {
    id: "wangbi",
    name: "王弼",
    latin: "Wang Bi",
    quote: "得意在忘象，得象在忘言。",
    source: "《周易略例·明象》",
    url: "https://zh.wikisource.org/zh-hant/周易略例/明象"
  },
  {
    id: "jikang",
    name: "嵇康",
    latin: "Ji Kang",
    quote: "然则心之与声，明为二物。",
    source: "《声无哀乐论》",
    url: "https://www.shidianguji.com/zh/book/SK2202/chapter/1jurr4pd9vvvf"
  },
  {
    id: "taoyuanming",
    name: "陶渊明",
    latin: "Tao Yuanming",
    quote: "悟已往之不谏，知来者之可追。",
    source: "《归去来兮辞》",
    url: "https://digitalarchive.npm.gov.tw/Collection/Detail/749?dep=P"
  },
  {
    id: "hanyu",
    name: "韩愈",
    latin: "Han Yu",
    quote: "闻道有先后，术业有专攻，如是而已。",
    source: "《师说》",
    url: "https://zh.wikisource.org/zh-hant/師說"
  },
  {
    id: "liuzongyuan",
    name: "柳宗元",
    latin: "Liu Zongyuan",
    quote: "故封建非圣人意也，势也。",
    source: "《封建论》",
    url: "https://zh.wikisource.org/wiki/封建論_(柳宗元)"
  },
  {
    id: "liuyuxi",
    name: "刘禹锡",
    latin: "Liu Yuxi",
    quote: "天之能，人固不能也；人之能，天亦有所不能也。",
    source: "《天论上》",
    url: "https://zh.wikisource.org/wiki/劉賓客文集_(四庫全書本)/卷05"
  },
  {
    id: "zhoudunyi",
    name: "周敦颐",
    latin: "Zhou Dunyi",
    quote: "一动一静，互为其根。",
    source: "《太极图说》",
    url: "https://zh.wikisource.org/zh-hant/太極圖說"
  },
  {
    id: "zhangzai",
    name: "张载",
    latin: "Zhang Zai",
    quote: "民，吾同胞；物，吾与也。",
    source: "《西铭》",
    url: "https://zh.wikisource.org/zh-hant/西銘"
  },
  {
    id: "chenghao",
    name: "程颢",
    latin: "Cheng Hao",
    quote: "仁者，浑然与物同体，义、礼、智、信皆仁也。",
    source: "《识仁篇》",
    url: "https://zh.wikisource.org/zh-hant/識仁篇"
  },
  {
    id: "chengyi",
    name: "程颐",
    latin: "Cheng Yi",
    quote: "体用一源，显微无间。",
    source: "《周易程氏传》序",
    url: "https://zh.wikisource.org/zh/程氏遺文"
  },
  {
    id: "wanganshi",
    name: "王安石",
    latin: "Wang Anshi",
    quote: "尽吾志也，而不能至者，可以无悔矣，其孰能讥之乎？",
    source: "《游褒禅山记》",
    url: "https://zh.wikisource.org/zh-hans/遊褒禪山記"
  },
  {
    id: "sushi",
    name: "苏轼",
    latin: "Su Shi",
    quote: "且夫天地之间，物各有主，苟非吾之所有，虽一毫而莫取。",
    source: "《前赤壁赋》",
    url: "https://zh.wikisource.org/zh-hans/前赤壁賦"
  },
  {
    id: "zhuxi",
    name: "朱熹",
    latin: "Zhu Xi",
    quote: "问渠那得清如许，为有源头活水来。",
    source: "《观书有感》其一",
    url: "https://zh.wikisource.org/wiki/觀書有感"
  },
  {
    id: "lujiuyuan",
    name: "陆九渊",
    latin: "Lu Jiuyuan",
    quote: "东海有圣人出焉，此心同也，此理同也。",
    source: "《宋史》卷四百三十四《陆九渊传》",
    url: "https://zh.wikisource.org/zh-hant/宋史/卷434"
  },
  {
    id: "wangyangming",
    name: "王阳明",
    latin: "Wang Yangming",
    quote: "知是行之始，行是知之成。",
    source: "《传习录》卷上，徐爱录",
    url: "https://zh.wikisource.org/zh-hant/傳習錄/卷上"
  },
  {
    id: "huangzongxi",
    name: "黄宗羲",
    latin: "Huang Zongxi",
    quote: "然则为天下之大害者，君而已矣。",
    source: "《明夷待访录·原君》",
    url: "https://zh.wikisource.org/zh-hant/明夷待訪錄"
  },
  {
    id: "guyanwu",
    name: "顾炎武",
    latin: "Gu Yanwu",
    quote: "保天下者，匹夫之贱与有责焉耳矣。",
    source: "《日知录》卷十七《正始》",
    url: "https://zh.wikisource.org/zh-hans/日知錄/卷17"
  },
  {
    id: "wangfuzhi",
    name: "王夫之",
    latin: "Wang Fuzhi",
    quote: "天下者，非一姓之私也。",
    source: "《读通鉴论》卷十一，晋武帝，第一则",
    url: "https://zh.wikisource.org/zh-hant/讀通鑒論/卷11"
  },
  {
    id: "daizhen",
    name: "戴震",
    latin: "Dai Zhen",
    quote: "人死于法，犹有怜之者；死于理，其谁怜之！",
    source: "《孟子字义疏证》卷上《理》",
    url: "https://zh.wikisource.org/zh-hans/孟子字義疏證"
  },
  {
    id: "zhangxuecheng",
    name: "章学诚",
    latin: "Zhang Xuecheng",
    quote: "六经皆史也。",
    source: "《文史通义》卷一《易教上》",
    url: "https://zh.wikisource.org/wiki/文史通義/卷1"
  },
  {
    id: "gongzizhen",
    name: "龚自珍",
    latin: "Gong Zizhen",
    quote: "落红不是无情物，化作春泥更护花。",
    source: "《己亥杂诗》其五",
    url: "https://zh.wikisource.org/wiki/己亥雜詩"
  },
  {
    id: "weiyuan",
    name: "魏源",
    latin: "Wei Yuan",
    quote: "为以夷攻夷而作，为以夷款夷而作，为师夷长技以制夷而作。",
    source: "《海国图志·原叙》",
    url: "https://zh.wikisource.org/zh-hans/海國圖志/原敘"
  },
  {
    id: "nagarjuna",
    name: "龙树",
    latin: "Nāgārjuna",
    quote: "以有空义故，一切法得成；若无空义者，一切则不成。",
    source: "《中论·观四谛品》第二十四，第十四偈",
    url: "https://eluc.app/read/T30n1564/4",
    translation: "鸠摩罗什译"
  },
  {
    id: "vasubandhu",
    name: "世亲",
    latin: "Vasubandhu",
    quote: "是诸识转变，分别、所分别，由此彼皆无，故一切唯识。",
    source: "《唯识三十论颂》第十七颂",
    url: "https://zh.wikisource.org/zh-hant/唯識三十論頌",
    translation: "玄奘译"
  },
  {
    id: "shantideva",
    name: "寂天",
    latin: "Śāntideva",
    quote: "若有补救之法，忧恼何益；若无补救之法，忧恼又有何益？",
    source: "《入菩萨行论》第六品第十颂",
    url: "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_zAntideva-bodhicaryAvatAra-alt.htm",
    original: "yadyastyeva pratīkāro daurmanasyena tatra kim / atha nāsti pratīkāro daurmanasyena tatra kim //",
    translation: "据原文直译"
  },
  {
    id: "dogen",
    name: "道元",
    latin: "Dōgen",
    quote: "所谓学佛道，就是学习自己。",
    source: "《正法眼藏·现成公按》",
    url: "https://www.otani.ac.jp/otani_view/kotoba/sfpjr7000001mkxi.html",
    original: "仏道をならふといふは、自己をならふ也。",
    translation: "据原文直译"
  },
  {
    id: "fukuzawa",
    name: "福泽谕吉",
    latin: "Fukuzawa Yukichi",
    quote: "缺乏独立精神的人，对国家的关切也不深。",
    source: "《劝学篇》第三编第一条",
    url: "https://www.aozora.gr.jp/cards/000296/files/47061_29420.html",
    original: "独立の気力なき者は国を思うこと深切ならず。",
    translation: "据原文直译"
  },
  {
    id: "nishida",
    name: "西田几多郎",
    latin: "Nishida Kitarō",
    quote: "所谓经验，就是照事实本来的样子去认识它。",
    source: "《善的研究》第一编第一章《纯粹经验》",
    url: "https://www.aozora.gr.jp/cards/000182/files/946_74853.html",
    original: "経験するというのは事実其儘に知るの意である。",
    translation: "据原文直译"
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = EAST_TEXTS;
}
