"use client"

import { X, Mail, Phone, MessageCircle } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/components/language-provider"

interface PrivacyTermsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PrivacyTermsModal({ isOpen, onClose }: PrivacyTermsModalProps) {
  const { language } = useLanguage()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-background via-background to-primary/5">
        <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border p-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {language === "ar" ? "الخصوصية والشروط" : "Privacy & Terms"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-accent/20">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-8">
          {/* Privacy Policy Section */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-primary">
              {language === "ar" ? "سياسة الخصوصية" : "Privacy Policy"}
              {language === "en" && " — سياسة الخصوصية"}
            </h3>
            <div className="prose prose-sm dark:prose-invert max-w-none space-y-3 text-muted-foreground">
              {language === "ar" ? (
                <>
                  <p className="leading-relaxed">
                    نحن ملتزمون بحماية خصوصيتك. مرحباً بك في Omni ID! نحن نأخذ بياناتك الشخصية على محمل الجد ونصف هنا
                    كيفية جمعها واستخدامها وتخزينها وحمايتها.
                  </p>
                  <p className="leading-relaxed">باستخدام هذا التطبيق، فإنك توافق على سياسة الخصوصية الخاصة بنا.</p>
                  <h4 className="font-semibold text-foreground mt-4">1. جمع المعلومات</h4>
                  <p className="leading-relaxed">
                    نقوم بجمع المعلومات التي تقدمها لنا مباشرة عند إنشاء حساب، أو استخدام خدماتنا، أو التواصل معنا. قد
                    تشمل هذه المعلومات الاسم، عنوان البريد الإلكتروني، رقم الهاتف، ومعلومات الهوية الرقمية.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">2. استخدام المعلومات</h4>
                  <p className="leading-relaxed">
                    نستخدم المعلومات التي نجمعها لتوفير وتحسين خدماتنا، والتواصل معك، وضمان أمان منصتنا. لن نشارك
                    معلوماتك الشخصية مع أطراف ثالثة دون موافقتك الصريحة.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">3. حماية البيانات</h4>
                  <p className="leading-relaxed">
                    نستخدم تقنيات التشفير المتقدمة وتقنية البلوكشين لحماية بياناتك. جميع المعلومات الحساسة يتم تخزينها
                    بشكل آمن ومشفر.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">4. حقوقك</h4>
                  <p className="leading-relaxed">
                    لديك الحق في الوصول إلى بياناتك الشخصية، وتصحيحها، أو حذفها في أي وقت. يمكنك أيضاً الاعتراض على
                    معالجة بياناتك أو طلب نقلها.
                  </p>
                </>
              ) : (
                <>
                  <p className="leading-relaxed">
                    We are committed to protecting your privacy. Welcome to Omni ID! We take your personal data
                    seriously and describe here how we collect, use, store, and protect it.
                  </p>
                  <p className="leading-relaxed">By using this app, you agree to our Privacy Policy.</p>
                  <h4 className="font-semibold text-foreground mt-4">1. Information Collection</h4>
                  <p className="leading-relaxed">
                    We collect information you provide directly when creating an account, using our services, or
                    communicating with us. This may include name, email address, phone number, and digital identity
                    information.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">2. Information Use</h4>
                  <p className="leading-relaxed">
                    We use collected information to provide and improve our services, communicate with you, and ensure
                    platform security. We will not share your personal information with third parties without your
                    explicit consent.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">3. Data Protection</h4>
                  <p className="leading-relaxed">
                    We use advanced encryption technologies and blockchain to protect your data. All sensitive
                    information is stored securely and encrypted.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">4. Your Rights</h4>
                  <p className="leading-relaxed">
                    You have the right to access, correct, or delete your personal data at any time. You can also object
                    to data processing or request data portability.
                  </p>
                </>
              )}
            </div>
          </section>

          {/* Terms and Conditions Section */}
          <section className="space-y-4 pt-6 border-t border-border">
            <h3 className="text-lg font-bold text-secondary">
              {language === "ar" ? "الشروط والأحكام" : "Terms & Conditions"}
              {language === "en" && " — الشروط والأحكام"}
            </h3>
            <div className="prose prose-sm dark:prose-invert max-w-none space-y-3 text-muted-foreground">
              {language === "ar" ? (
                <>
                  <p className="leading-relaxed">
                    مرحباً بك في Omni ID. باستخدام هذا التطبيق، فإنك توافق على الالتزام بالشروط والأحكام التالية.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">1. قبول الشروط</h4>
                  <p className="leading-relaxed">
                    باستخدام Omni ID، فإنك توافق على هذه الشروط والأحكام وسياسة الخصوصية الخاصة بنا. إذا كنت لا توافق
                    على أي جزء من هذه الشروط، يجب عليك عدم استخدام التطبيق.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">2. استخدام الخدمة</h4>
                  <p className="leading-relaxed">
                    أنت توافق على استخدام Omni ID فقط للأغراض القانونية والمشروعة. يُحظر استخدام التطبيق لأي نشاط احتيالي
                    أو غير قانوني أو ضار.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">3. الهوية الرقمية</h4>
                  <p className="leading-relaxed">
                    أنت مسؤول عن الحفاظ على سرية معلومات حسابك والهوية الرقمية الخاصة بك. أي نشاط يحدث تحت حسابك هو
                    مسؤوليتك.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">4. المدفوعات والمعاملات</h4>
                  <p className="leading-relaxed">
                    جميع المعاملات المالية عبر Pi Network تخضع لشروط وأحكام Pi Network. نحن لا نتحمل المسؤولية عن أي
                    خسائر ناتجة عن المعاملات.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">5. التعديلات</h4>
                  <p className="leading-relaxed">
                    نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سيتم إخطارك بأي تغييرات جوهرية عبر التطبيق أو البريد
                    الإلكتروني.
                  </p>
                </>
              ) : (
                <>
                  <p className="leading-relaxed">
                    Welcome to Omni ID. By using this app, you agree to comply with the following terms and conditions.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">1. Acceptance of Terms</h4>
                  <p className="leading-relaxed">
                    By using Omni ID, you agree to these Terms and Conditions and our Privacy Policy. If you do not
                    agree with any part of these terms, you must not use the app.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">2. Use of Service</h4>
                  <p className="leading-relaxed">
                    You agree to use Omni ID only for lawful and legitimate purposes. Using the app for any fraudulent,
                    illegal, or harmful activity is prohibited.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">3. Digital Identity</h4>
                  <p className="leading-relaxed">
                    You are responsible for maintaining the confidentiality of your account information and digital
                    identity. Any activity under your account is your responsibility.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">4. Payments and Transactions</h4>
                  <p className="leading-relaxed">
                    All financial transactions via Pi Network are subject to Pi Network's terms and conditions. We are
                    not responsible for any losses resulting from transactions.
                  </p>
                  <h4 className="font-semibold text-foreground mt-4">5. Modifications</h4>
                  <p className="leading-relaxed">
                    We reserve the right to modify these terms at any time. You will be notified of any material changes
                    via the app or email.
                  </p>
                </>
              )}
            </div>
          </section>

          {/* Contact Us Section */}
          <section className="space-y-4 pt-6 border-t border-border">
            <h3 className="text-lg font-bold text-accent">
              {language === "ar" ? "اتصل بنا" : "Contact Us"}
              {language === "en" && " — اتصل بنا"}
            </h3>
            <Card className="p-5 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center">
                    <Mail className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{language === "ar" ? "البريد الإلكتروني" : "Email"}</p>
                    <a href="mailto:ahlamaboawwad1985@gmail.com" className="text-sm font-medium hover:text-accent">
                      ahlamaboawwad1985@gmail.com
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center">
                    <Phone className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{language === "ar" ? "الهاتف" : "Phone"}</p>
                    <a href="tel:+962799831937" className="text-sm font-medium hover:text-accent">
                      +962 79 983 1937
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-accent/20 flex items-center justify-center">
                    <MessageCircle className="h-5 w-5 text-accent" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">WhatsApp</p>
                    <Button asChild size="sm" className="bg-accent hover:bg-accent/90 text-white w-full">
                      <a
                        href="https://wa.me/+962799831937"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {language === "ar" ? "تواصل عبر واتساب" : "Contact via WhatsApp"}
                      </a>
                    </Button>
                  </div>
                </div>
                <div className="pt-2 border-t border-accent/20">
                  <p className="text-xs text-muted-foreground">{language === "ar" ? "الاسم" : "Name"}</p>
                  <p className="font-semibold">Ahlam Abu Awwad</p>
                </div>
              </div>
            </Card>
          </section>
        </div>
      </Card>
    </div>
  )
}
