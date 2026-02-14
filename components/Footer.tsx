import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-4 text-lg font-semibold text-amber-900">Danúbia Nantes</h3>
            <p className="text-sm text-gray-600">
              Personalizados únicos e exclusivos. Miniaturas de carros e canecas personalizadas com qualidade e cuidado.
            </p>
          </div>
          
          <div>
            <h4 className="mb-4 text-sm font-semibold text-gray-900">Produtos</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/produtos" className="hover:text-amber-600 transition-colors">
                  Miniaturas de Carros
                </Link>
              </li>
              <li>
                <Link href="/produtos" className="hover:text-amber-600 transition-colors">
                  Canecas Personalizadas
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="mb-4 text-sm font-semibold text-gray-900">Empresa</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/sobre" className="hover:text-amber-600 transition-colors">
                  Sobre Nós
                </Link>
              </li>
              <li>
                <Link href="/contato" className="hover:text-amber-600 transition-colors">
                  Contato
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="mb-4 text-sm font-semibold text-gray-900">Ajuda</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/rastreamento" className="hover:text-amber-600 transition-colors">
                  📦 Rastrear Pedido
                </Link>
              </li>
              <li>
                <Link href="/politica-privacidade" className="hover:text-amber-600 transition-colors">
                  Política de Privacidade
                </Link>
              </li>
              <li>
                <Link href="/termos" className="hover:text-amber-600 transition-colors">
                  Termos de Uso
                </Link>
              </li>
              <li>
                <Link href="/trocas-devolucoes" className="hover:text-amber-600 transition-colors">
                  Trocas e Devoluções
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 border-t pt-8 text-center text-sm text-gray-600">
          <p>&copy; {new Date().getFullYear()} Danúbia Nantes Personalizados. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  )
}




