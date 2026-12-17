const stages = [
  "巴黎日常",
  "搬车与收纳",
  "骑行感受",
  "出行装备",
  "外观与预算",
  "尺寸与取舍",
];
const dims =
  "轻便好提 紧凑好折 骑着舒服 城市通勤 复杂路面 速度响应 行李空间 性价比 外观 长期使用".split(
    " ",
  );
const photos = [2730, 1347, 2728, 830];
const questions = [
  ["在巴黎，你最常骑车去做什么？", "上学或通勤|逛街买菜|沿河散心|周末去郊外"],
  ["一周大概骑几天？", "偶尔骑|两三天|四天以上"],
  ["单程通常骑多远？", "不到 3 公里|3 到 8 公里|超过 8 公里"],
  ["骑车途中会换乘地铁或火车吗？", "几乎不会|每周几次|几乎每天"],
  ["到家或学校后，车通常放在哪儿？", "宽敞的室内|小公寓的角落|座位旁或桌下"],
  ["要提着车爬楼梯吗？", "很少，有电梯|偶尔一两层|每天都要搬"],
  [
    "提车时，多少重量比较能接受？",
    "希望不超过 9 kg|约 12 kg|约 15 kg|重量不太重要",
  ],
  ["提一箱约 10 kg 的水上楼，你觉得怎样？", "很吃力|短距离可以|比较轻松"],
  ["折起来尽量小，对你有多重要？", "有地方放就行|小些更好|空间非常紧张"],
  ["平时骑车熟练吗？", "刚开始骑|日常骑没问题|经常长途骑行"],
  ["喜欢怎样的节奏？", "慢慢看风景|轻快匀速|想骑得快些"],
  [
    "遇到石板路和坑洼，你最在意什么？",
    "主要走平路|偶尔颠簸也要舒服|常走烂路，稳当最重要",
  ],
  [
    "碰到长坡会怎么骑？",
    "基本没坡，简单就好|希望能换到轻松的挡位|常爬坡，需要很多挡位",
  ],
  [
    "想要电机帮你踩得轻松些吗？",
    "只考虑普通自行车|两种都愿意试|更喜欢电动助力|必须有电动助力",
  ],
  ["喜欢怎样坐在车上？", "身体前倾，骑得灵活|自然微微前倾|坐直一些，看清街景"],
  ["出门通常带什么？", "只带随身小包|电脑和课本|采购或过夜行李"],
  ["下雨天还会骑吗？", "通常不骑|小雨会骑|风雨无阻"],
  ["折好车后，多数时候怎么移动？", "提起来走|推一段再提|希望一路推着走"],
  ["会带车坐 Eurostar 或 TGV 吗？", "很少|每年几次|经常跨城旅行"],
  ["停车时最常遇到哪种情况？", "能带进室内|偶尔锁在街边|常在室外停较久"],
  ["只看样子，你更喜欢哪一辆？", "A|B|C|D"],
  ["最喜欢哪一类颜色？", "黑白灰或银色|绿色或蓝色|红色或紫色|都喜欢"],
  ["你更喜欢哪种车架？", "经典钢架|钢主架配钛后架|轻巧的钛主架|没有特别偏好"],
  [
    "在英国买车，裸车预算是多少？",
    "£1,000|£1,600|£2,500|£3,500|£5,000|不设上限",
  ],
  ["为减轻重量，愿意多花多少钱？", "不想加钱|最多约 £500|轻便值得多花钱"],
  ["准备骑多久？", "一两年|三至五年|五年以上"],
  ["你的身高是多少？（厘米）", "number"],
  ["内腿长是多少？（厘米，可跳过）", "number"],
  ["体重是多少？（公斤，可跳过）", "number"],
  ["请按重要程度依次选出三项", "rank"],
  ["还有什么需要特别留意？（可跳过）", "note"],
];
const $ = (id) => document.getElementById(id),
  app = $("app"),
  key = "paris-quiz-v2";
let a = [],
  q = 0,
  persist = true;
try {
  const state = JSON.parse(localStorage.getItem(key));
  if (
    state &&
    Array.isArray(state.a) &&
    Number.isInteger(state.q) &&
    state.q >= 0 &&
    state.q <= questions.length
  )
    ({ a, q } = state);
} catch {}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ a, q }));
  } catch {
    persist = false;
  }
}
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const choice = (i) => questions[i][1].split("|")[a[i]];
const photo = (src, alt) => '<img src="' + src + '" alt="' + alt + '">';
document.addEventListener(
  "error",
  (e) => {
    if (e.target.tagName === "IMG")
      e.target.replaceWith(
        document.createTextNode(e.target.alt + " · 图片暂不可用"),
      );
  },
  true,
);
const dialog = document.querySelector("dialog");
$("reset").onclick = () => dialog.showModal();
dialog.onclose = () => {
  if (dialog.returnValue === "yes") {
    a = [];
    q = 0;
    render();
  }
  dialog.returnValue = "";
};
function render() {
  save();
  document
    .querySelector("main")
    .classList.toggle("results", q === questions.length);
  if (q === questions.length) report();
  else quiz();
  app.querySelector("h2").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function quiz() {
  const [title, type] = questions[q],
    s = [5, 9, 15, 20, 26, 31].findIndex((n) => q < n);
  let body = "";
  if (type === "rank") {
    a[q] ??= [];
    body =
      '<p>先选最重要的，再点一次可取消。</p><div class="grid">' +
      dims
        .map((d, i) => {
          const n = a[q].indexOf(i);
          return (
            '<button type="button" class="rank" aria-pressed="' +
            (n >= 0) +
            '">' +
            (n >= 0 ? n + 1 + " · " : "") +
            d +
            "</button>"
          );
        })
        .join("") +
      "</div>";
  } else if (type === "number")
    body =
      (q === 27 ? "<p>赤脚靠墙，从地面量到大腿根部。</p>" : "") +
      '<input aria-labelledby="title" type="number" step="any" min="1" max="300" inputmode="decimal">';
  else if (type === "note")
    body =
      '<p>例如手腕不适、楼梯很窄。备注仅随报告保存，供试骑时参考。</p><textarea rows="4" aria-labelledby="title"></textarea>';
  else
    body =
      '<div role="group" aria-labelledby="title" class="' +
      (q === 20 ? "grid" : "") +
      '">' +
      type
        .split("|")
        .map(
          (v, i) =>
            '<label><input type="radio" name="answer" value="' +
            i +
            '" ' +
            (a[q] === i ? "checked" : "") +
            ">" +
            (q === 20
              ? photo("photos/" + photos[i] + ".jpg", "款式 " + v)
              : "") +
            v +
            "</label>",
        )
        .join("") +
      "</div>";
  app.innerHTML =
    '<div class="row"><small>0' +
    (s + 1) +
    " / 06　" +
    stages[s] +
    "</small><span>" +
    (q + 1) +
    " / " +
    questions.length +
    '</span></div><progress aria-label="答题进度" value="' +
    (q + 1) +
    '" max="' +
    questions.length +
    '"></progress><form novalidate><h2 id="title" tabindex="-1">' +
    title +
    "</h2>" +
    body +
    '<div id="msg" role="status"></div><nav><button id="prev" type="button" ' +
    (!q ? "disabled" : "") +
    '>← 上一步</button><button class="primary">' +
    (q === 30 ? "生成报告" : "下一步") +
    "　→</button></nav></form>" +
    (persist ? "" : "本次无法自动保存，请勿刷新。");
  if (a[29]?.length === 3 && q < 29 && a[26]) {
    const back = document.createElement("button");
    back.type = "button";
    back.id = "recalc";
    back.textContent = "保存修改并重算报告";
    back.onclick = () => {
      if (!a[26] || (field && !field.validity.valid)) {
        $("msg").textContent = "请检查尺寸。";
        return;
      }
      q = questions.length;
      render();
    };
    app.append(back);
  }
  const field = app.querySelector("input[type=number],textarea");
  if (field) field.value = a[q] ?? "";
  app.oninput = (e) => {
    a[q] = field ? field.value : +e.target.value;
    save();
    $("msg").textContent = "";
  };
  app.querySelectorAll(".rank").forEach(
    (b, i) =>
      (b.onclick = () => {
        if (a[q].includes(i)) a[q] = a[q].filter((v) => v !== i);
        else if (a[q].length < 3) a[q].push(i);
        else return ($("msg").textContent = "已选满三项，请先取消一项。");
        save();
        quiz();
        app.querySelectorAll(".rank")[i].focus();
      }),
  );
  $("prev").onclick = () => {
    q--;
    render();
  };
  app.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    const error = field
      ? !field.validity.valid || (q === 26 && !field.value)
        ? "请填写有效的正数（不超过 300）。"
        : ""
      : type === "rank"
        ? a[q].length !== 3
          ? "请依次选满三项。"
          : ""
        : a[q] == null
          ? "请选择一个答案再继续。"
          : "";
    if (error) return ($("msg").textContent = error);
    q++;
    render();
  };
}
const name = (b) =>
  (b.electric ? "Electric " : "") +
  b.line +
  " Line · " +
  b.gears +
  " 速" +
  (b.rack ? " · 带架" : "") +
  " · " +
  b.colour;
function match() {
  const budget = [1000, 1600, 2500, 3500, 5000, Infinity][a[23]];
  const w = [
    1 + a[5] * 2 + (2 - a[7]) + a[3] + a[24],
    1 + a[3] * 2 + a[4] + a[8] + a[18],
    1 + a[2] + a[11] * 2 + (a[9] === 0 ? 2 : 0) + (a[0] === 2),
    1 + a[1] + (a[0] === 0 ? 2 : 0) + a[16] + a[17],
    1 + a[11] * 2 + a[12] + (a[0] === 3 ? 2 : 0),
    1 + a[10] + a[9],
    1 + a[15] * 2 + (a[0] === 1),
    1 + (2 - a[24]) * 2 + a[19] + (5 - a[23]),
    2,
    1 + a[25] * 2,
  ];
  a[29].forEach((d, i) => (w[d] *= [3, 2.3, 1.7][i]));
  const rows = bikes
    .filter((b) =>
      a[13] === 0 ? !b.electric : a[13] === 3 ? b.electric : true,
    )
    .map((b) => {
      const g = b.line === "G",
        e = b.electric,
        r = b.rack,
        h = b.gears,
        ti = b.line === "T",
        p = b.line === "P";
      const target = [9, 12, 15, 22][a[6]],
        bar = ["Low", "Mid", "High"][a[14]];
      const lift = Math.max(
        5,
        Math.min(100, 104 - (b.kg - 7) * 6 - Math.max(0, b.kg - target) * 5),
      );
      const colour =
        a[21] === 3 ||
        [
          /White|Black|Grey|Metallic|Titanium|Ice/,
          /Blue|Green/,
          /Red|Amethyst/,
        ][a[21]].test(b.colour);
      const look = bikes.find((x) => +x.id === photos[a[20]]);
      const points = [
        lift,
        g ? 45 : ti || (p && e) ? 86 : 96,
        (g ? 89 : 67) + (b.bars.includes(bar) ? 9 : 0) + (e ? 2 : 0),
        68 +
          (b.guards ? 5 * a[16] : 0) +
          (r ? 7 * a[17] : 0) +
          (e ? 6 : 0) -
          (g ? 6 : 0),
        Math.min(
          100,
          (g ? 70 : 42) +
            (h >= 8 ? 26 : h >= 3 ? 12 : 0) +
            (e ? 23 : 0) +
            (a[12] === 0 ? 12 : 0),
        ),
        Math.min(100, 50 + lift * 0.32 + (h >= 4 ? 12 : 0) + (e ? 14 : 0)),
        (b.line === "A" ? 40 : 68) + (r ? 28 : 0),
        Math.max(12, 100 - (b.price - 999) / 55),
        40 +
          (look.line === b.line ? 30 : 0) +
          (colour ? 15 : 0) +
          (a[22] === 3 || a[22] === (ti ? 2 : p ? 1 : 0) ? 15 : 0),
        88 - (e ? 18 : 0) - (h >= 12 ? 6 : 0) + (h <= 3 ? 5 : 0),
      ];
      const penalty =
        a[5] === 2 && a[7] === 0 ? Math.min(28, Math.max(0, b.kg - 9) * 4) : 0;
      const score = Math.round(
        Math.max(
          0,
          Math.min(
            100,
            points.reduce((s, n, i) => s + n * w[i], 0) /
              w.reduce((x, y) => x + y) -
              penalty +
              (a[13] === 2 && e ? 12 : 0),
          ),
        ),
      );
      const best = points
        .map((n, i) => [w[i] * (n - 50), dims[i]])
        .sort((x, y) => y[0] - x[0])[0][1];
      const reason =
        "优势在" +
        best +
        "。" +
        (g
          ? "20 英寸轮更适合颠簸路。"
          : b.kg <= 10
            ? "不足 10 kg，上楼省力。"
            : r
              ? "带架方便推行和放行李。"
              : e
                ? "助力能减轻爬坡负担。"
                : "16 英寸轮适合紧凑收纳。");
      const trade =
        (b.kg > target ? "超过你的提重偏好。" : "") +
        (g
          ? "折后占空间。"
          : h === 1
            ? "单速爬坡费力。"
            : e
              ? "需要充电和维护电池。"
              : !b.guards
                ? "雨天需另配挡泥板。"
                : !r
                  ? "无后架，带行李先试前包。"
                  : "车架增加搬运负担。") +
        (b.price > budget ? " 超预算 £" + (b.price - budget) : "");
      return { ...b, score, reason, trade };
    })
    .sort((x, y) => y.score - x.score || x.price - y.price);
  return { rows, budget, w };
}
function report() {
  app.oninput = null;
  const { rows, budget, w } = match(),
    b = rows[0],
    g = b.line === "G";
  const label = (x) =>
    name(x) + " · £" + x.price + " · " + x.kg + " kg 起 · " + x.score + " 分";
  const alt = (x, empty) => (x ? label(x) + "\n" + x.url : empty);
  const bar = ["Low", "Mid", "High"][a[14]];
  const gear =
    b.gears +
    " 速" +
    (b.gears === 1
      ? "适合平路，先试坡道起步。"
      : b.gears >= 8
        ? "可尝试更细的坡道换挡。"
        : "适合日常街道，试试载物上坡。");
  const extras =
    100 +
    (b.electric ? 0 : 50) +
    (a[15] ? 100 : 0) +
    (!b.guards && a[16] ? 60 : 0);
  const fit = [
    "先试 " + gear,
    g
      ? "按 S / M / L 试整车尺寸，车把随尺寸调整。"
      : "先试 " +
        (b.bars.includes(bar) ? bar : "Mid") +
        " 把，可选 " +
        b.bars +
        "。低把偏前倾，中把自然，高把偏直立。",
    "身高 " +
      a[26] +
      " cm，建议先试原配座杆。" +
      b.seat +
      (a[27]
        ? "。内腿长 " +
          a[27] +
          " cm，" +
          (+a[27] > 83
            ? "请比较加长或伸缩杆，确认兼容性。"
            : "请检查最低座高和膝盖弯曲。")
        : "。先量内腿长再定。"),
    "先看 " + b.colour + " 实车。照片为系列示意，其他颜色和组合价格需复核。",
    "折叠尺寸（英国官网原文） " +
      b.fold +
      "。" +
      b.wheel +
      " 英寸轮。" +
      (b.line === "T"
        ? "钛主架"
        : b.line === "P"
          ? "钢主架与钛后架"
          : "钢主架") +
      "。" +
      b.carrier +
      "。" +
      (b.guards ? "含挡泥板。" : "挡泥板未含或未核实。") +
      (b.electric ? "拆电池后 " + b.withoutBattery + " kg。" : ""),
    "必备建议：头盔和锁" +
      (b.electric ? "，检查随车灯" : "、前后灯") +
      (a[15] ? "、兼容通勤包" : "") +
      (!b.guards && a[16] ? "、挡泥板" : "") +
      "。预留 £" +
      extras +
      "，裸车 £" +
      b.price +
      "，合计约 £" +
      (b.price + extras) +
      "。选配防雨罩、补胎工具另留 £60。配件为个人规划估算，非官方报价。",
    "预算内首选　" +
      alt(
        rows.find((x) => x.price <= budget),
        "没有符合助力要求的预算内配置。",
      ),
    "更便宜　" +
      alt(
        rows.find((x) => x.price < b.price),
        "已经是候选最低价。",
      ),
    "更轻　" +
      alt(
        rows.find((x) => x.kg < b.kg),
        "已经是候选最轻配置。",
      ),
    "到店试骑清单\n□ 穿平时的鞋，确认双手够把、刹车顺手、腿部舒适\n□ 带日常行李试坡、急停和石板路\n□ 自己折叠、推过门槛、提上一层楼\n□ 核对实重、车手与行李载重限制" +
      (a[28] ? "（自报 " + a[28] + " kg）" : "") +
      "和配件接口" +
      (b.electric ? "，试拆电池并确认列车电池规定" : "") +
      (a[18] ? "，出发前核对具体车次折叠及装袋规定" : "") +
      (a[19] ? "。尽量带入室内，避免长时间街停。" : ""),
    "匹配分用于相对比较，并非概率。按助力要求筛选，预算单独标注。你的权重依次为\n" +
      dims.map((d, i) => d + " " + w[i].toFixed(1)).join(" · ") +
      "。\n英国官网 " +
      b.checked +
      " 快照，重量为官方起始值，库存及实车重量以门店为准。",
  ];

  const answers = questions
    .map(
      ([t, k], i) =>
        t +
        "　" +
        (i === 29
          ? a[i].map((n) => dims[n]).join(" > ")
          : ["number", "note"].includes(k)
            ? a[i] || "跳过"
            : choice(i)),
    )
    .join("\n");
  const full =
    "Kelly’s Personal Bike Finder — Paris Edition\n首选 " +
    label(b) +
    "\n前三名见排名前 3 项\n\n" +
    fit.join("\n\n") +
    "\n\n" +
    rows
      .map(
        (x, i) =>
          i + 1 + ". " + label(x) + "\n" + x.reason + x.trade + "\n" + x.url,
      )
      .join("\n\n") +
    "\n\n原始答案\n" +
    answers;
  const link = (x) =>
    '<a href="' +
    x.url +
    '" target="_blank" rel="noopener noreferrer">英国官网 ↗</a>';
  app.innerHTML =
    '<small>THE SHORTLIST　/　KELLY</small><h2 tabindex="-1">首选 ' +
    name(b) +
    "</h2><p>" +
    a[29].map((i) => dims[i]).join("　›　") +
    '</p><div class="top">' +
    rows
      .slice(0, 3)
      .map(
        (x, i) =>
          "<article>" +
          photo(x.image, x.line + " Line") +
          "<small>0" +
          (i + 1) +
          "　/　" +
          x.score +
          " 分</small><h3>" +
          name(x) +
          "</h3>£" +
          x.price +
          " · " +
          x.kg +
          " kg 起<p>" +
          x.reason +
          x.trade +
          "</p>" +
          link(x) +
          "</article>",
      )
      .join("") +
    "</div><h3>试车与预算</h3>" +
    fit
      .map(
        (v) =>
          "<p>" +
          esc(v)
            .replace(
              /https:\/\/www.brompton.com\/p\/[\w/-]+/g,
              (u) => '<a href="' + u + '">英国官网 ↗</a>',
            )
            .replaceAll("\n", "<br>") +
          "</p>",
      )
      .join("") +
    "<details><summary>全部候选排名（" +
    rows.length +
    "）</summary>" +
    rows
      .map(
        (x, i) =>
          "<p><b>" +
          (i + 1) +
          ". " +
          label(x) +
          "</b><br>" +
          x.reason +
          x.trade +
          " " +
          link(x) +
          "</p>",
      )
      .join("") +
    "</details><details><summary>查看原始答案</summary><pre>" +
    esc(answers) +
    '</pre></details><p>完整报告含身体尺寸与备注，分享前请确认。</p><div class="actions"><button id="copy">复制报告</button><button id="txt">导出 TXT</button><button id="share">分享</button><button id="edit">修改答案</button></div><p id="msg" role="status"></p><textarea id="manual" aria-label="手动复制报告" rows="6" hidden></textarea>';
  const say = (t) => ($("msg").textContent = t);
  const fallback = () => {
    const m = $("manual");
    m.hidden = false;
    m.value = full;
    m.focus();
    m.select();
    say("请长按或按 Ctrl/Cmd+C 复制，也可以导出 TXT。");
  };
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(full);
      say("已复制完整报告");
    } catch {
      fallback();
    }
  };
  $("share").onclick = async () => {
    try {
      await navigator.share({ title: "Find Your Brompton", text: full });
      say("已调用分享");
    } catch (e) {
      if (e.name !== "AbortError") fallback();
    }
  };
  $("txt").onclick = () => {
    const l = document.createElement("a");
    l.href = URL.createObjectURL(
      new Blob(["\uFEFF", full], { type: "text/plain;charset=utf-8" }),
    );
    l.download = "Brompton-Paris.txt";
    document.body.append(l);
    l.click();
    l.remove();
    setTimeout(() => URL.revokeObjectURL(l.href), 30000);
  };
  $("edit").onclick = () => {
    q = 0;
    render();
  };
}
render();
