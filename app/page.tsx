import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-50 to-amber-100 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 text-4xl font-bold text-amber-900 sm:text-5xl md:text-6xl">
              Danúbia Nantes
              <span className="block text-amber-700">Personalizados</span>
            </h1>
            <p className="mb-8 text-lg text-amber-800 sm:text-xl">
              Miniaturas de carros exclusivas e canecas personalizadas com qualidade e cuidado especial.
              Produtos únicos feitos para você!
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/produtos"
                className="rounded-lg bg-amber-600 px-8 py-3 text-white font-semibold transition-colors hover:bg-amber-700"
              >
                Ver Produtos
              </Link>
              <Link
                href="/sobre"
                className="rounded-lg border-2 border-amber-600 px-8 py-3 text-amber-600 font-semibold transition-colors hover:bg-amber-50"
              >
                Conheça Mais
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <svg
                  className="h-8 w-8 text-amber-600"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Produtos Únicos</h3>
              <p className="text-gray-600">
                Cada peça é cuidadosamente selecionada e personalizada especialmente para você.
              </p>
            </div>

            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <svg
                  className="h-8 w-8 text-amber-600"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Qualidade Garantida</h3>
              <p className="text-gray-600">
                Trabalhamos apenas com materiais de alta qualidade para garantir sua satisfação.
              </p>
            </div>

            <div className="text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                <svg
                  className="h-8 w-8 text-amber-600"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">Entrega Rápida</h3>
              <p className="text-gray-600">
                Enviamos para todo o Brasil com rastreamento completo e segurança.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">Nossos Produtos</h2>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Link
              href="/produtos?categoria=miniaturas"
              className="group relative overflow-hidden rounded-lg bg-white shadow-md transition-transform hover:scale-105"
            >
              <div className="aspect-video bg-gradient-to-br from-amber-200 to-amber-300" />
              <div className="p-6">
                <h3 className="mb-2 text-2xl font-semibold text-gray-900">Miniaturas de Carros</h3>
                <p className="text-gray-600">
                  Fuscas, Kombis e outros modelos personalizados com detalhes únicos.
                </p>
                <span className="mt-4 inline-block text-amber-600 font-semibold group-hover:underline">
                  Ver Miniaturas →
                </span>
              </div>
            </Link>

            <Link
              href="/produtos?categoria=canecas"
              className="group relative overflow-hidden rounded-lg bg-white shadow-md transition-transform hover:scale-105"
            >
              <div className="aspect-video bg-gradient-to-br from-amber-200 to-amber-300" />
              <div className="p-6">
                <h3 className="mb-2 text-2xl font-semibold text-gray-900">Canecas Personalizadas</h3>
                <p className="text-gray-600">
                  Canecas únicas e exclusivas com designs personalizados para você.
                </p>
                <span className="mt-4 inline-block text-amber-600 font-semibold group-hover:underline">
                  Ver Canecas →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
