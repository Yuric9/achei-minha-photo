/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Paleta "dia de prova": asfalto, pista, faixa, giz e o limão do logo
      colors: {
        asfalto: '#0E0E10', // fundo
        pista: '#17171B',   // superfícies (painéis, barras)
        faixa: '#2B2B31',   // bordas e divisórias
        nevoa: '#9C9CA6',   // texto secundário
        giz: '#F4F4EF',     // texto principal
        bib: '#FAFAF5',     // o papel do número de peito
        limao: '#C6FF00',   // marca: só em ações, seleção e progresso
        alerta: '#FF6B5A'   // erros
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
