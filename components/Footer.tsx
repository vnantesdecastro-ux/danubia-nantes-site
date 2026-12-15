import Link from 'next/link'
import FooterWhatsapp from '@/components/FooterWhatsapp'
import LogoMark from '@/components/LogoMark'
import { STORE_NAME } from '@/lib/brand'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#e4d9c8] bg-[#1c1917] text-[#f4efe6]">
      <div className="container mx-auto px-4 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <LogoMark className="h-12 w-12" />
            <p className="mt-4 font-display text-2xl leading-tight">{STORE_NAME}</p>
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Miniaturas de carros e canecas feitas com cuidado, para presente ou coleção.
            </p>
            <FooterWhatsapp />
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-stone-300">Loja</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/loja" className="hover:text-white">
                  Todos os produtos
                </Link>
              </li>
              <li>
                <Link href="/loja?categoria=miniaturas" className="hover:text-white">
                  Miniaturas
                </Link>
              </li>
              <li>
                <Link href="/loja?categoria=canecas" className="hover:text-white">
                  Canecas
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-stone-300">Casa</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/sobre" className="hover:text-white">
                  Sobre
                </Link>
              </li>
              <li>
                <Link href="/contato" className="hover:text-white">
                  Contato
                </Link>
              </li>
              <li>
                <Link href="/rastreamento" className="hover:text-white">
                  Rastrear pedido
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-stone-300">Ajuda</h4>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <Link href="/politica-privacidade" className="hover:text-white">
                  Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="hover:text-white">
                  Termos
                </Link>
              </li>
              <li>
                <Link href="/trocas-devolucoes" className="hover:text-white">
                  Trocas e devoluções
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-stone-500">
          © {new Date().getFullYear()} {STORE_NAME}
        </div>
      </div>
    </footer>
  )
}
