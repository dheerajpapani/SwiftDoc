export default function TermsOfServicePage() {
    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center pt-24 pb-12 px-4 selection:bg-purple-500/30">
            <div className="max-w-3xl w-full bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-2xl shadow-2xl">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-8">Terms of Service</h1>

                <div className="space-y-6 text-slate-300 leading-relaxed font-light">
                    <p className="text-sm text-slate-500">Last Updated: October 2026</p>

                    <section className="space-y-3">
                        <h2 className="text-2xl font-semibold text-white">1. Acceptance of Terms</h2>
                        <p>By accessing or using the SwiftDoc platform, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-2xl font-semibold text-white">2. Description of Service</h2>
                        <p>SwiftDoc provides an artificial intelligence-driven document generation and management platform. We reserve the right to modify, suspend, or discontinue the service at any time, with or without notice.</p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-2xl font-semibold text-white">3. User Responsibilities</h2>
                        <ul className="list-disc pl-5 space-y-2 text-slate-400">
                            <li>You are responsible for maintaining the confidentiality of your API keys and account credentials.</li>
                            <li>You agree not to use SwiftDoc for any unlawful purposes or to generate malicious, defamatory, or harmful content.</li>
                            <li>You understand that AI-generated content may not always be accurate, and you are solely responsible for reviewing and verifying the output before use.</li>
                        </ul>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-2xl font-semibold text-white">4. Intellectual Property</h2>
                        <p>You retain all rights to the input parameters, text, and outlines you provide to the service. The generated output is provided to you for your direct use, subject to the inherent limitations of generative AI models. SwiftDoc retains all rights to the platform infrastructure, design, and code.</p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-2xl font-semibold text-white">5. Limitation of Liability</h2>
                        <p>SwiftDoc and its operators shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use or inability to use the service, including data loss or generation inaccuracies.</p>
                    </section>
                </div>
            </div>
        </div>
    );
}
