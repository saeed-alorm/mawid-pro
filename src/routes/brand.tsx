import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Download, Languages } from "lucide-react";
import type { CSSProperties } from "react";
import originalArabic from "@/assets/bwaqto/arabic.svg?no-inline";
import approvedArabic from "@/assets/bwaqto/arabic-flow-study.svg?no-inline";
import { BrandSplitFlap } from "@/components/brand-split-flap";
import primary from "@/assets/bwaqto/bwaqto.svg?no-inline";
import alternate from "@/assets/bwaqto/bwa2to.svg?no-inline";
import icon from "@/assets/bwaqto/icon.svg?no-inline";
import palette from "@/assets/bwaqto/owner-palette.json?url&no-inline";
import paletteValues from "@/assets/bwaqto/owner-palette.json";
import motion from "@/assets/bwaqto/split-flap.gif?no-inline";
import manual from "@/assets/bwaqto/bwaqto-brand-guide-v0.2.pdf?url&no-inline";
import css from "@/components/brand-guide.css?url";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/brand")({
  head: () => ({
    meta: [
      { title: "بِ وقتو · bwaqto | Brand guide" },
      {
        name: "description",
        content: "Bilingual identity, artwork and product guidelines for the bwaqto pilot.",
      },
    ],
    links: [
      { rel: "stylesheet", href: css },
      { rel: "icon", type: "image/svg+xml", href: icon },
    ],
  }),
  component: BrandGuide,
});

function AssetLink({ url, file, label }: { url: string; file: string; label: string }) {
  return (
    <a className="bgx-download" href={url} download={file}>
      <Download size={15} aria-hidden="true" />
      {label}
    </a>
  );
}

function BrandGuide() {
  const { lang, dir, setLang } = useI18n();
  const ar = lang === "ar";
  const say = (en: string, arabicText: string) => (ar ? arabicText : en);
  const sections = [
    ["identity", say("Wordmarks", "الاسم")],
    ["arabic-study", say("Arabic lettering", "الحروف العربية")],
    ["motion", say("Split flap", "اللوح القلّاب")],
    ["icon", say("App icon", "الأيقونة")],
    ["system", say("Color & type", "اللون والخط")],
    ["product", say("Product use", "الاستخدام")],
  ];
  const marks = [
    {
      url: approvedArabic,
      file: "bwaqto-arabic.svg",
      name: "بِ وقتو",
      label: say("Arabic", "العربية"),
      copy: say(
        "Lebanese shop-sign lettering. Keep the kasra and the space after بِ.",
        "حروف مستوحاة من لافتات المحال اللبنانية. نحافظ على الكسرة والفراغ بعد بِ.",
      ),
    },
    {
      url: primary,
      file: "bwaqto.svg",
      name: "bwaqto",
      label: say("Primary Latin", "الاسم اللاتيني الأساسي"),
      copy: say(
        "Use the lowercase q spelling for owner sign-in, the portal and routine references.",
        "نستخدم التهجئة بحرف q وبأحرف صغيرة في تسجيل الدخول وبوابة الإدارة والمراسلات.",
      ),
    },
    {
      url: alternate,
      file: "bwa2to.svg",
      name: "bwa2to",
      label: say("Alternate Latin", "الاسم اللاتيني البديل"),
      copy: say(
        "Use the 2 spelling when telling the pronunciation story or responding to someone who uses it.",
        "نستخدم التهجئة بالرقم 2 عند رواية قصة النطق أو لدى مخاطبة من يستخدمها.",
      ),
    },
  ];
  return (
    <main
      className="brand-guide"
      lang={lang}
      dir={dir}
      style={
        {
          "--guide-blue": paletteValues.brand,
          "--guide-surface": paletteValues.surface,
          "--guide-on-blue": paletteValues.onBrand,
        } as CSSProperties
      }
    >
      <header className="bgx-top">
        <div className="bgx-wrap bgx-top-inner">
          <a
            href="#brand-top"
            className="bgx-brand"
            aria-label={say("bwaqto brand guide", "دليل هوية بِ وقتو")}
          >
            <img src={icon} alt="" width="32" height="32" />
            <img src={ar ? approvedArabic : primary} alt="" width="83" />
          </a>
          <div className="bgx-tools">
            <button type="button" lang={ar ? "en" : "ar"} onClick={() => setLang(ar ? "en" : "ar")}>
              <Languages size={16} aria-hidden="true" />
              {ar ? "English" : "العربية"}
            </button>
            <Link to="/pilot" search={{ view: "owner" }}>
              {say("Open pilot", "فتح العرض")}
              <ArrowRight size={16} aria-hidden="true" className="bgx-arrow" />
            </Link>
          </div>
        </div>
      </header>
      <div id="brand-top" className="bgx-cover">
        <div className="bgx-wrap bgx-cover-grid">
          <div>
            <p className="bgx-edition">{say("Pilot edition · v0.2", "نسخة التجربة · ٠٫٢")}</p>
            <h1>{say("Brand guide", "دليل الهوية")}</h1>
            <p>
              {say(
                "One place for owners to manage appointments and their team. A booking app with the business’s own name for its customers.",
                "مساحة واحدة لصاحب النشاط لإدارة المواعيد وفريق العمل، وتطبيق حجز يحمل اسم نشاطه لعملائه.",
              )}
            </p>
          </div>
          <div className="bgx-cover-marks" aria-label="بِ وقتو · bwaqto">
            <img src={approvedArabic} alt="بِ وقتو" />
            <img src={primary} alt="bwaqto" />
          </div>
        </div>
      </div>
      <nav className="bgx-nav" aria-label={say("Guide sections", "أقسام الدليل")}>
        <div className="bgx-wrap">
          {sections.map(([id, label]) => (
            <a key={id} href={"#" + id}>
              {label}
            </a>
          ))}
          <AssetLink
            url={manual}
            file="bwaqto-brand-guide-v0.2.pdf"
            label={say("Download manual (PDF)", "تنزيل الدليل (PDF)")}
          />
        </div>
      </nav>
      <div className="bgx-wrap bgx-content">
        <section id="identity">
          <h2>{say("One name, two pronunciations", "اسم واحد بلفظين")}</h2>
          <p className="bgx-lead">
            {say(
              "Saeed and Rabeeh pronounce the ق as they do in the Shouf. Many Lebanese speakers pronounce it as a glottal stop. That’s why one name has two domains",
              "يلفظ سعيد وربيع القاف على طريقة أهل الشوف، ويلفظها كثير من اللبنانيين همزة. لذلك يحمل اسم واحد نطاقين",
            )}{" "}
            — <bdi dir="ltr">bwaqto.com</bdi> {say("and", "و")} <bdi dir="ltr">bwa2to.com</bdi>.
          </p>
          <div className="bgx-mark-grid">
            {marks.map((m) => (
              <article className="bgx-mark-card" key={m.file}>
                <div className="bgx-specimen">
                  <img src={m.url} alt={m.name} />
                </div>
                <h3>{m.label}</h3>
                <p>{m.copy}</p>
                <AssetLink url={m.url} file={m.file} label={say("Download SVG", "تنزيل SVG")} />
              </article>
            ))}
          </div>
          <p className="bgx-note">
            {say(
              "These are the selected wordmarks. Scale their outlines proportionally and give both scripts equal visual weight. For the pilot, leave roughly half the height of the Latin o around a bilingual lockup, or one Arabic dot around a compact Arabic mark.",
              "هذه هي الكتابات المختارة للاسم. غيّر حجمها بالتناسب وامنح الخطّين وزناً بصرياً متساوياً. في التجربة نترك حول الشعار الثنائي فراغاً يعادل نصف ارتفاع حرف o تقريباً، وحول الشعار العربي الصغير عرض نقطة عربية.",
            )}
          </p>
        </section>
        <section id="arabic-study" aria-labelledby="arabic-study-title">
          <h2 id="arabic-study-title">{say("Arabic wordmark", "الشعار العربي")}</h2>
          <p className="bgx-lead">
            {say(
              "Compare the letter spacing at display size and at the width of a portal header.",
              "قارن المسافات بين الحروف في الرسمين بالحجم الكبير وبالحجم الذي يظهر به الاسم في أعلى البوابة.",
            )}
          </p>
          <div className="bgx-arabic-comparison">
            {[
              {
                url: originalArabic,
                label: say("Original lettering", "الرسم الأوّل"),
                file: "bwaqto-arabic-original.svg",
                downloadLabel: say("Download the original SVG", "تنزيل الرسم الأوّل بصيغة SVG"),
              },
              {
                url: approvedArabic,
                label: say("Approved fluid lettering", "الرسم الانسيابي المعتمد"),
                file: "bwaqto-arabic-flow-study.svg",
                downloadLabel: say("Download the approved SVG", "تنزيل الرسم المعتمد بصيغة SVG"),
              },
            ].map(({ url, label, file, downloadLabel }) => (
              <figure key={url} className="bgx-arabic-sample">
                <figcaption>{label}</figcaption>
                <div className="bgx-arabic-display">
                  <img src={url} alt="بِ وقتو" lang="ar" />
                </div>
                <div className="bgx-arabic-header-size">
                  <span>{say("Header size · 83 px", "حجم الترويسة · ٨٣ بكسل")}</span>
                  <img src={url} width="83" alt="" />
                </div>
                <AssetLink url={url} file={file} label={downloadLabel} />
              </figure>
            ))}
          </div>
          <p className="bgx-note">
            {say(
              "In the approved drawing, the gap after بِ is wider than the gap between و and ق. Follow the continuous pen stroke from ق through ت to the final و.",
              "في الرسم المعتمد، تركنا بعد «بِ» مسافة أوسع من المسافة بين الواو والقاف. ومن القاف إلى التاء فالواو الأخيرة، تنساب الحروف بضربة قلم واحدة.",
            )}
          </p>
        </section>
        <section id="motion" className="bgx-motion" aria-labelledby="bgx-motion-title">
          <h2 id="bgx-motion-title">
            {say("Approved split-flap motion", "حركة اللوح القلّاب المعتمدة")}
          </h2>
          <p className="bgx-lead">
            {say(
              "The fourth character folds from q to 2 and back in a continuous loop. Pause on either spelling or slow down the fold.",
              "تنقلب الخانة الرابعة من حرف q إلى الرقم 2 ثم تعود، وتتكرّر الحركة باستمرار. يمكنك إيقافها عند أيّ من التهجئتين أو إبطاؤها.",
            )}
          </p>
          <BrandSplitFlap />
          <AssetLink
            url={motion}
            file="bwaqto-split-flap-study.gif"
            label={say("Download the original GIF study", "تنزيل الدراسة الأولى بصيغة GIF")}
          />
        </section>
        <section id="icon" className="bgx-split">
          <div>
            <h2>{say("The owner app icon", "أيقونة تطبيق الإدارة")}</h2>
            <p className="bgx-lead">
              {say(
                "The bowl of ب crosses the hourglass between its two white caps. Its diamond dot sits on the vertical centerline. The kasra belongs to the full Arabic wordmark.",
                "يمرّ جسم الباء أمام الساعة الرملية بين قاعدتيها البيضاوين. تقع نقطة الباء المعيّنة على المحور العمودي. وتظهر الكسرة في الشعار العربي الكامل.",
              )}
            </p>
            <p>
              {say(
                "Display the standalone icon at 32 × 32 px or larger. At 32 px the dot and both caps are clear. In a smaller space, use the name بِ وقتو or bwaqto as a text label.",
                "اعرض الأيقونة المنفردة بمقاس ٣٢ × ٣٢ بكسل على الأقلّ. عند هذا الحجم تبقى النقطة والقاعدتان واضحتين. في مساحة أصغر، اكتب الاسم «بِ وقتو» أو «bwaqto».",
              )}
            </p>
            <AssetLink
              url={icon}
              file="bwaqto-owner-icon.svg"
              label={say("Download icon SVG", "تنزيل الأيقونة بصيغة SVG")}
            />
          </div>
          <div className="bgx-icon-specimen">
            <img
              width="128"
              height="128"
              src={icon}
              alt={say(
                "White Arabic baa and hourglass on cobalt",
                "باء وساعة رملية باللون الأبيض على خلفية زرقاء",
              )}
            />
            <div className="bgx-sizes">
              {[32, 48].map((s) => (
                <div key={s}>
                  <img width={s} height={s} alt="" src={icon} />
                  <small>
                    {s === 32 ? say("32 px minimum", "٣٢ بكسل كحدّ أدنى") : say("48 px", "٤٨ بكسل")}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="system">
          <h2>{say("Color and interface type", "اللون وخطوط الواجهة")}</h2>
          <div className="bgx-system">
            <div>
              <div className="bgx-swatches">
                <div className="bgx-swatch cobalt">
                  <strong>{say("Cobalt", "الأزرق الكوبالتي")}</strong>
                  <code>{paletteValues.brand}</code>
                </div>
                <div className="bgx-swatch white">
                  <strong>{say("White", "الأبيض")}</strong>
                  <code>{paletteValues.surface}</code>
                </div>
              </div>
              <p>
                {say(
                  "In the pilot palette, cobalt marks the owner’s primary action and artwork. White is the surface and the foreground on cobalt. This exact pair has 7.34:1 contrast.",
                  "في لوحة ألوان التجربة، نستخدم الأزرق الكوبالتي للهوية والإجراء الأساسي. والأبيض للخلفية وللعناصر فوق الأزرق. يبلغ تباين هذين اللونين 7.34:1.",
                )}
              </p>
              <AssetLink
                url={palette}
                file="bwaqto-owner-palette.json"
                label={say("Download palette JSON", "تنزيل قيم الألوان بصيغة JSON")}
              />
            </div>
            <div className="bgx-type">
              <div className="bgx-type-samples">
                <span lang="en" dir="ltr">
                  Appointments
                </span>
                <span lang="ar" dir="rtl">
                  المواعيد
                </span>
              </div>
              <p>
                {say(
                  "Use Inter for Latin UI and Tajawal for Arabic UI, with a system sans-serif fallback. These are pilot defaults. Use the outlined wordmarks only for the name.",
                  "نعتمد في التجربة Inter للواجهة اللاتينية وTajawal للعربية، ثم خط النظام عند الحاجة. تُستخدم ملفات الشعار المرسومة للاسم فقط.",
                )}
              </p>
              <p>
                {say(
                  "Allow long labels and diacritics to wrap without clipping. Provide visible focus and a written status alongside any color cue.",
                  "اسمح بالتفاف العناوين الطويلة من دون قصّ الحروف وحركاتها. وضّح موضع التركيز وأضف نصاً للحالة مع أي إشارة لونية.",
                )}
              </p>
            </div>
          </div>
        </section>
        <section id="product">
          <h2>{say("Whose app is it?", "لمن هذا التطبيق؟")}</h2>
          <div className="bgx-product-grid">
            <article>
              <h3>{say("Owner and team", "صاحب النشاط والفريق")}</h3>
              <p>
                {say(
                  "Use بِ وقتو on management sign-in and portal navigation. Show the active business name separately so staff can identify their workspace.",
                  "تظهر بِ وقتو في تسجيل الدخول وتصفّح بوابة الإدارة. يظهر اسم النشاط على حدة ليعرف الفريق مساحة العمل المفتوحة.",
                )}
              </p>
              <Link to="/pilot" search={{ view: "owner" }}>
                {say("Open the owner workspace", "فتح واجهة الإدارة")}
                <ArrowRight size={16} className="bgx-arrow" />
              </Link>
            </article>
            <article>
              <h3>{say("Customers of the business", "عملاء النشاط التجاري")}</h3>
              <p>
                {say(
                  "Use the salon’s own name, logo and theme from booking through confirmation. A request stays pending until the owner confirms it.",
                  "ترافق العميل هوية الصالون واسمه وألوانه من الحجز إلى التأكيد. ويبقى الطلب قيد الموافقة حتى يؤكده صاحب النشاط.",
                )}
              </p>
              <Link to="/pilot" search={{ view: "customer" }}>
                {say("Open the salon booking screen", "فتح واجهة حجز الصالون")}
                <ArrowRight size={16} className="bgx-arrow" />
              </Link>
            </article>
          </div>
          <p className="bgx-note">
            {say(
              "In Arabic, mirror reading flow and directional navigation. Keep logos, the hourglass and Latin identifiers in their original orientation.",
              "في الواجهة العربية اعكس اتجاه القراءة والتنقّل، وحافظ على اتجاه الشعارات والساعة الرملية والمعرّفات اللاتينية.",
            )}
          </p>
        </section>
      </div>
    </main>
  );
}
