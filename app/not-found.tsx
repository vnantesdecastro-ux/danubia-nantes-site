import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-amber-600 mb-4">404</h1>
          <h2 className="text-4xl font-bold text-amber-900 mb-4">
            Página Não Encontrada
          </h2>
          <p className="text-lg text-amber-800 mb-8">
            Ops! A página que você está procurando não existe ou foi movida.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="mb-6">
            <svg
              className="mx-auto h-24 w-24 text-amber-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <p className="text-gray-600 mb-8">
            Não se preocupe! Você pode voltar para a página inicial ou explorar nossos produtos.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="px-8 py-3 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 transition-colors"
            >
              Voltar para Home
            </Link>
            <Link
              href="/produtos"
              className="px-8 py-3 bg-white text-amber-600 border-2 border-amber-600 rounded-lg font-semibold hover:bg-amber-50 transition-colors"
            >
              Ver Produtos
            </Link>
          </div>
        </div>

        <div className="text-sm text-amber-700">
          <p>Ou tente uma dessas páginas:</p>
          <div className="mt-4 flex flex-wrap gap-4 justify-center">
            <Link href="/" className="hover:text-amber-900 underline">
              Início
            </Link>
            <Link href="/produtos" className="hover:text-amber-900 underline">
              Produtos
            </Link>
            <Link href="/rastreamento" className="hover:text-amber-900 underline">
              Rastreamento
            </Link>
            <Link href="/login" className="hover:text-amber-900 underline">
              Login
            </Link>
            <Link href="/minha-conta" className="hover:text-amber-900 underline">
              Minha Conta
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

