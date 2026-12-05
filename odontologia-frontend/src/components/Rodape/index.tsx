import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

function InstagramIcon({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
    );
}

function FacebookIcon({ size = 18 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
    );
}

const links = [
    { label: "Início", href: "#inicio" },
    { label: "Serviços", href: "#servicos" },
    { label: "Contato", href: "#contatos" },
];

export default function Rodape() {
    return (
        <footer className="bg-[#141414] text-white">
            <div className="mx-auto max-w-7xl px-6 py-14 md:px-12">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Image
                                src="/dente.png"
                                alt="Logo da Clínica Sorrir"
                                width={40}
                                height={30}
                            />
                            <span className="text-xl font-bold">Clínica Sorrir</span>
                        </div>
                        <p className="mt-4 max-w-xs text-sm leading-6 text-gray-400">
                            Cuidando do seu sorriso com carinho, tecnologia e profissionais dedicados ao seu bem-estar.
                        </p>
                        <div className="mt-6 flex items-center gap-3">
                            <a
                                href="https://www.instagram.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:border-[var(--cor-primaria)] hover:bg-[var(--cor-primaria)] hover:text-white"
                            >
                                <InstagramIcon size={18} />
                            </a>
                            <a
                                href="https://www.facebook.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:border-[var(--cor-primaria)] hover:bg-[var(--cor-primaria)] hover:text-white"
                            >
                                <FacebookIcon size={18} />
                            </a>
                            <a
                                href="https://wa.me/5511999999999"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:border-[var(--cor-secundaria)] hover:bg-[var(--cor-secundaria)] hover:text-white"
                            >
                                <Phone size={18} />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-white">Navegação</h2>
                        <ul className="mt-5 space-y-3 text-sm text-gray-400">
                            {links.map((link) => (
                                <li key={link.href}>
                                    <a href={link.href} className="transition hover:text-white">
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                            <li>
                                <Link href="/agendamento" className="inline-flex items-center gap-2 font-semibold text-[var(--cor-secundaria)] transition hover:brightness-110">
                                    Agendar consulta
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-white">Contato</h2>
                        <ul className="mt-5 space-y-4 text-sm text-gray-400">
                            <li className="flex items-start gap-3">
                                <MapPin size={18} className="mt-0.5 shrink-0 text-[var(--cor-secundaria)]" />
                                <span>Rua das Flores, 123 — Centro, São Paulo - SP</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone size={18} className="shrink-0 text-[var(--cor-secundaria)]" />
                                <a href="tel:+5511999999999" className="transition hover:text-white">
                                    (11) 99999-9999
                                </a>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail size={18} className="shrink-0 text-[var(--cor-secundaria)]" />
                                <a href="mailto:contato@clinicasorrir.com.br" className="transition hover:text-white">
                                    contato@clinicasorrir.com.br
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-wider text-white">Horário de atendimento</h2>
                        <ul className="mt-5 space-y-4 text-sm text-gray-400">
                            <li className="flex items-start gap-3">
                                <Clock size={18} className="mt-0.5 shrink-0 text-[var(--cor-secundaria)]" />
                                <div>
                                    <p className="text-white">Segunda a Sexta</p>
                                    <p>08:00 às 18:00</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <Clock size={18} className="mt-0.5 shrink-0 text-[var(--cor-secundaria)]" />
                                <div>
                                    <p className="text-white">Sábado</p>
                                    <p>08:00 às 12:00</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm text-gray-500 md:flex-row md:px-12">
                    <p>© 2026 Clínica Sorrir. Todos os direitos reservados.</p>
                    <p>Cuidado e confiança para o seu sorriso.</p>
                </div>
            </div>
        </footer>
    );
}