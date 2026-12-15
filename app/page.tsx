import type { Metadata } from "next";
import Link from "next/link";
import FeaturedProducts from "@/components/FeaturedProducts";
import { pageMetadata } from "@/lib/seo";
import { STORE_NAME } from "@/lib/brand";

export const metadata: Metadata = pageMetadata({
  title: `${STORE_NAME} | Miniaturas e canecas`,
  description:
    `Miniaturas de carros personalizadas (Fuscas, Kombis) e canecas exclusivas, feitas no ${STORE_NAME}.`,
  path: "/",
});

export default function Home() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(154,52,18,0.12),_transparent_42%)]" />
        <div className="container relative mx-auto grid items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.28em] text-[#9a3412]">
              Ateliê em casa
            </p>
            <h1 className="font-display text-5xl leading-[1.05] text-stone-900 sm:text-6xl">
              Miniaturas e canecas
              <span className="block italic text-[#9a3412]">feitas para guardar.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-stone-600">
              Fuscas, Kombis e canecas personalizadas, com acabamento caprichado e envio para todo o Brasil.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/loja" className="btn-primary">
                Loja
              </Link>
              <Link href="/login" className="btn-secondary">
                Entrar
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Link href="/loja?categoria=miniaturas" className="surface-card p-6 md:mt-10">
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Coleção</p>
              <h2 className="mt-3 font-display text-2xl">Miniaturas</h2>
              <p className="mt-2 text-sm text-stone-600">Carros clássicos com detalhes únicos.</p>
            </Link>
            <Link href="/loja?categoria=canecas" className="surface-card p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500">Presente</p>
              <h2 className="mt-3 font-display text-2xl">Canecas</h2>
              <p className="mt-2 text-sm text-stone-600">Peças exclusivas para o dia a dia.</p>
            </Link>
            <div className="surface-card col-span-2 p-6">
              <p className="font-display text-xl">Qualidade, envio rastreado e atendimento próximo.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#9a3412]">Em destaque</p>
            <h2 className="mt-2 font-display text-3xl text-stone-900">Peças da casa</h2>
          </div>
          <Link href="/loja" className="hidden text-sm font-semibold text-[#9a3412] sm:inline">
            Ver tudo →
          </Link>
        </div>
        <FeaturedProducts />
      </section>
    </div>
  );
}
