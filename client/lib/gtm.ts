// ============================================================
// GTM DataLayer Utility
// ============================================================
// এই ফাইলটি Google Tag Manager এর dataLayer এর সাথে কাজ করে।
// সব GTM push events এখানে centralized করা হয়েছে।
// ============================================================

declare global {
  interface Window {
    dataLayer: Record<string, any>[];
  }
}

// ✅ Safe dataLayer push (SSR safe)
export const gtmPush = (event: Record<string, any>): void => {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(event);
};

// ============================================================
// 📦 Course Events
// ============================================================

/** কোর্স লিস্ট ভিউ - যখন কোর্স সেকশন দেখা যায় */
export const gtmViewCourseList = (params: {
  subject: string;
  courseIds: string[];
  courseNames: string[];
}) => {
  gtmPush({
    event: "view_course_list",
    subject: params.subject,
    course_ids: params.courseIds,
    course_names: params.courseNames,
  });
};

/** কোর্স ফিল্টার ক্লিক - যখন ট্যাগ বাটন ক্লিক করা হয় */
export const gtmFilterClick = (params: {
  subject: string;
  tag: string;
}) => {
  gtmPush({
    event: "filter_click",
    subject: params.subject,
    filter_tag: params.tag,
  });
};

/** কোর্স কার্ড ক্লিক - যখন কোনো কোর্সে ক্লিক করা হয় */
export const gtmCourseCardClick = (params: {
  courseId: string;
  courseName: string;
  price: string | number;
  subject?: string;
}) => {
  gtmPush({
    event: "course_card_click",
    course_id: params.courseId,
    course_name: params.courseName,
    price: Number(params.price),
    subject: params.subject || "",
  });
};

// ============================================================
// 📺 Course Details / Video Events
// ============================================================

/** কোর্স ডিটেইলস পেজ ভিউ */
export const gtmViewCourseDetail = (params: {
  courseId: string;
  courseName: string;
  price: string | number;
  totalVideos: number;
  totalChapters: number;
}) => {
  gtmPush({
    event: "view_course_detail",
    course_id: params.courseId,
    course_name: params.courseName,
    price: Number(params.price),
    total_videos: params.totalVideos,
    total_chapters: params.totalChapters,
  });
};

/** ভিডিও সিলেক্ট - যখন কোনো ভিডিওতে ক্লিক করা হয় */
export const gtmSelectVideo = (params: {
  videoId: string;
  videoTitle: string;
  courseId: string;
  courseName: string;
  videoType: "vdocipher" | "youtube";
  isFree: boolean;
}) => {
  gtmPush({
    event: "select_video",
    video_id: params.videoId,
    video_title: params.videoTitle,
    course_id: params.courseId,
    course_name: params.courseName,
    video_type: params.videoType,
    is_free: params.isFree,
  });
};

/** "এখনই কিনুন" বাটন ক্লিক */
export const gtmBeginCheckout = (params: {
  courseId: string;
  courseName: string;
  price: string | number;
}) => {
  gtmPush({
    event: "begin_checkout",
    course_id: params.courseId,
    course_name: params.courseName,
    price: Number(params.price),
    currency: "BDT",
  });
};

/** রিলেটেড কোর্স ক্লিক */
export const gtmRelatedCourseClick = (params: {
  courseId: string;
  courseName: string;
  price: string | number;
  fromCourseId: string;
}) => {
  gtmPush({
    event: "related_course_click",
    course_id: params.courseId,
    course_name: params.courseName,
    price: Number(params.price),
    from_course_id: params.fromCourseId,
  });
};

// ============================================================
// 💳 Payment Events
// ============================================================

/** পেমেন্ট মেথড সিলেক্ট */
export const gtmSelectPaymentMethod = (params: {
  method: string;
  itemType: string;
  price: number;
}) => {
  gtmPush({
    event: "select_payment_method",
    payment_method: params.method,
    item_type: params.itemType,
    price: params.price,
    currency: "BDT",
  });
};

/** পেমেন্ট সাবমিট */
export const gtmSubmitPayment = (params: {
  method: string;
  itemId: string;
  itemType: string;
  price: number;
  shippingFee?: number;
}) => {
  gtmPush({
    event: "submit_payment",
    payment_method: params.method,
    item_id: params.itemId,
    item_type: params.itemType,
    price: params.price,
    shipping_fee: params.shippingFee || 0,
    total: params.price,
    currency: "BDT",
  });
};

/** পেমেন্ট সফল */
export const gtmPurchaseSuccess = (params: {
  method: string;
  itemId: string;
  itemType: string;
  total: number;
}) => {
  gtmPush({
    event: "purchase",
    payment_method: params.method,
    item_id: params.itemId,
    item_type: params.itemType,
    total: params.total,
    currency: "BDT",
  });
};

/** পেমেন্ট ফেইল */
export const gtmPurchaseFailed = (params: {
  method: string;
  itemId: string;
  itemType: string;
  errorMessage: string;
}) => {
  gtmPush({
    event: "purchase_failed",
    payment_method: params.method,
    item_id: params.itemId,
    item_type: params.itemType,
    error_message: params.errorMessage,
  });
};

// ============================================================
// 🔍 All Courses Page Events
// ============================================================

/** Subject ট্যাব ক্লিক */
export const gtmSubjectTabClick = (params: {
  subject: string;
  isAll: boolean;
}) => {
  gtmPush({
    event: "subject_tab_click",
    subject: params.isAll ? "all" : params.subject,
    is_all: params.isAll,
  });
};