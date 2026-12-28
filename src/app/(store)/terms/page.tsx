import Link from "next/link";
import { formatMoney } from "@/lib/data";
import { DELIVERY_TIME_HOME, DELIVERY_TIME_OTHER, DHAKA_DELIVERY_CHARGE, HANDOVER_TIME, OUTSIDE_DHAKA_DELIVERY_CHARGE } from "@/lib/delivery";
import { RETURN_POLICY_PATH, RETURN_WINDOW_LINE, SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_TEL, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/order-copy";

export const metadata = {
  title: "শর্তাবলি",
  description: "কেনা সাথী থেকে কেনাকাটার শর্ত: অর্ডার, দাম, ডেলিভারির সময়, পণ্য ও টাকা ফেরত আর বিক্রয়োত্তর সেবা।",
  alternates: { canonical: "/terms" }
};

const linkClass = "font-semibold text-blue-700 hover:text-blue-900";
const contactClass = "font-semibold text-slate-700 hover:text-blue-700";

// DBID (dbid.gov.bd/faq, questions 1-2) requires these terms in Bangla and clearly stating
// buying and selling, delivery time, refunds, returns and after-sales service.
export default function TermsPage() {
  return (
    <section className="py-10">
      <article className="container-page max-w-3xl" lang="bn">
        <p className="text-sm font-semibold text-blue-700">নীতি</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">শর্তাবলি</h1>
        <p className="mt-2 text-sm text-slate-500">সর্বশেষ হালনাগাদ: ২৮ ডিসেম্বর ২০২৬</p>

        <div className="mt-8 space-y-8 text-sm leading-7 text-slate-600">
          <div>
            <h2 className="text-lg font-bold text-slate-950">ক্রয়-বিক্রয় ও অর্ডার</h2>
            <p className="mt-2">
              অর্ডার দেওয়া মানে পণ্যটা কেনার প্রস্তাব। আমরা যাচাই করে নিশ্চিত করলে অর্ডার চূড়ান্ত হয়। অর্ডার নম্বর আর
              চেকআউটে দেওয়া মোবাইল নম্বর দিয়ে{" "}
              <Link className={linkClass} href="/track-order">অর্ডার ট্র্যাক করুন</Link> পেজে যেকোনো সময় অবস্থা দেখা
              যায়। পণ্য স্টকে না থাকলে, ঠিকানায় ডেলিভারি সম্ভব না হলে বা অর্ডার ভুয়া মনে হলে আমরা অর্ডার বাতিল করতে
              পারি; তখন আপনাকে জানানো হবে।
            </p>
            <p className="mt-2">
              &ldquo;শীঘ্রই আসছে&rdquo; পণ্যে আগ্রহ জানানো কোনো অর্ডার নয়। পণ্য হাতে আসার আগে কোনো অর্ডার বা টাকা নেওয়া হয় না।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">দাম ও ডেলিভারি চার্জ</h2>
            <p className="mt-2">
              সব দাম বাংলাদেশি টাকায় (৳)। ডেলিভারি চার্জ চেকআউটে যোগ হয়: ঢাকায় {formatMoney(DHAKA_DELIVERY_CHARGE)}, বাকি
              সব জেলায় {formatMoney(OUTSIDE_DHAKA_DELIVERY_CHARGE)}। চেকআউটে যে মোট টাকা দেখেন, সেটাই চূড়ান্ত। কোনো
              লুকানো খরচ নেই।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">পেমেন্ট</h2>
            <p className="mt-2">
              এখন ক্যাশ অন ডেলিভারি চালু আছে: পণ্য দেখে ডেলিভারিম্যানকে টাকা দিন। অনলাইন পেমেন্ট চালু হলে তা অনুমোদিত
              পেমেন্ট গেটওয়ে দিয়ে হবে আর চেকআউটে স্পষ্ট লেখা থাকবে।
            </p>
          </div>

          <div data-testid="terms-delivery-time">
            <h2 className="text-lg font-bold text-slate-950">ডেলিভারির সময়সীমা</h2>
            <p className="mt-2">
              আমরা ময়মনসিংহ থেকে পণ্য পাঠাই। অর্ডার নিশ্চিত হওয়ার {HANDOVER_TIME} মধ্যে পণ্য কুরিয়ারে দেওয়া হয়।
              কুরিয়ারে দেওয়ার পর পৌঁছাতে লাগে:
            </p>
            <ul className="mt-2 list-disc space-y-2 pl-5">
              <li>ময়মনসিংহ জেলায়: {DELIVERY_TIME_HOME}</li>
              <li>ঢাকাসহ বাকি সব জেলায়: {DELIVERY_TIME_OTHER}</li>
            </ul>
            <p className="mt-2">
              দুর্যোগ, হরতাল বা কুরিয়ারের সমস্যায় দেরি হলে আমরা ফোনে জানাব। পুরো ঠিকানা দিন আর ডেলিভারির দিন ফোন চালু রাখুন।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">অর্ডার বাতিল</h2>
            <p className="mt-2">
              পণ্য কুরিয়ারে দেওয়ার আগে অর্ডার নম্বর জানিয়ে বিনা খরচে অর্ডার বাতিল করতে পারেন। পাঠানোর পরে নিচের
              ফেরতের নিয়ম চলবে।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">পণ্য ফেরত ও বদল</h2>
            <p className="mt-2">
              {RETURN_WINDOW_LINE}। যাচাই করা ত্রুটিতে ফেরত পাঠানোর কুরিয়ার খরচ আমরা দিই। শুধু &ldquo;পছন্দ হয়নি&rdquo; বা
              &ldquo;মত বদলেছি&rdquo; কারণে ফেরত নেওয়া হয় না। বিস্তারিত:{" "}
              <Link className={linkClass} href={RETURN_POLICY_PATH}>রিটার্ন ও টাকা ফেরতের নীতি</Link>।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">মূল্য ফেরত</h2>
            <p className="mt-2">
              ফেরত পণ্য যাচাইয়ে ঠিক থাকলে ৭ কর্মদিবসের মধ্যে আপনার বিকাশ, নগদ বা ব্যাংক অ্যাকাউন্টে টাকা পাঠানো হয়।
              অনলাইনে পরিশোধ করা টাকা সম্ভব হলে একই মাধ্যমে ফেরত যায়।
            </p>
          </div>

          <div data-testid="terms-after-sales">
            <h2 className="text-lg font-bold text-slate-950">বিক্রয়োত্তর সেবা</h2>
            <p className="mt-2">
              পণ্য পাওয়ার পর ব্যবহার বা সমস্যা নিয়ে ফোন, WhatsApp বা ইমেইলে আমাদের জানাতে পারেন। কোনো পণ্যে ওয়ারেন্টি
              থাকলে তার মেয়াদ আর শর্ত পণ্যের পেজে লেখা থাকে। লেখা না থাকলে সেই পণ্যে ওয়ারেন্টি নেই, তবে ওপরের ফেরত ও
              বদলের নিয়ম চলবে।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">পণ্যের রিভিউ</h2>
            <p className="mt-2">
              শুধু পণ্যটা হাতে পাওয়া ক্রেতা রিভিউ দিতে পারেন, আর প্রতিটা রিভিউ যাচাইয়ের পরে দেখানো হয়। গালিগালাজ, ব্যক্তিগত
              তথ্য বা পণ্যের সাথে সম্পর্কহীন লেখা থাকলে রিভিউ বাদ যেতে পারে।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">দায়ের সীমা</h2>
            <p className="mt-2">
              কোনো অর্ডারে আমাদের দায় সেই অর্ডারে আপনার দেওয়া টাকা পর্যন্ত। ডেলিভারিতে দেরি বা পণ্য না থাকার কারণে হওয়া
              পরোক্ষ ক্ষতির দায় আমরা নিই না।
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">প্রযোজ্য আইন</h2>
            <p className="mt-2">এই শর্তাবলি গণপ্রজাতন্ত্রী বাংলাদেশের আইন অনুযায়ী চলবে।</p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-950">যোগাযোগ ও অভিযোগ</h2>
            <p className="mt-2">
              ফোন: <a className={contactClass} href={SUPPORT_PHONE_TEL}>{SUPPORT_PHONE_DISPLAY}</a>
              <br />
              WhatsApp:{" "}
              <a className={contactClass} href={WHATSAPP_URL} rel="noopener noreferrer" target="_blank">{WHATSAPP_DISPLAY}</a>
              <br />
              ইমেইল: support@kenasathi.com
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
