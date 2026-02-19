import ui from "./ui.js"
import api from "./api.js"

const pensamentosSet = new Set()

async function adicionarChaveAoPensamento() {
  try { 
    const pensamentos = await api.buscarPensamentos()
    pensamentos.forEach(pensamento => { 
      const chave = `${pensamento.conteudo.trim().toLowerCase()}-${pensamento.autoria.trim().toLowerCase()}`
      pensamentosSet.add(chave)
    })
  } catch (error) {
    alert("Erro ao adicionar chaves aos pensamentos")
  }  
}

function removerEspacos(string) {
  return string.replaceAll(/\s+/g, " ")
}

const regexConteudo = /^[A-Za-zÀ-ÿ\s\,.]{10,}$/
const regexAutoria = /^[A-Za-zÀ-ÿ\s]{3,15}$/

function validarConteudo(conteudo) {
  return regexConteudo.test(conteudo)
}

function validarAutoria(autoria) {
  return regexAutoria.test(autoria)
}

document.addEventListener("DOMContentLoaded", () => {
  ui.renderizarPensamentos()
  adicionarChaveAoPensamento()

  const formularioPensamento = document.getElementById("pensamento-form")
  const botaoCancelar = document.getElementById("botao-cancelar")
  const inputBusca = document.querySelector("#campo-busca")


  formularioPensamento.addEventListener("submit", manipularSubmissaoFormulario)
  botaoCancelar.addEventListener("click", manipularCancelamento)
  inputBusca.addEventListener("input", manipularBusca)
})

async function manipularSubmissaoFormulario(event) {
  event.preventDefault()
  const id = document.getElementById("pensamento-id").value
  const conteudo = document.getElementById("pensamento-conteudo").value
  const autoria = document.getElementById("pensamento-autoria").value
  const data = document.getElementById("pensamento-data").value
  
  const conteudoSemEspacos = removerEspacos(conteudo)
  const autoriaSemEspacos = removerEspacos(autoria)

  if (!validarConteudo(conteudoSemEspacos)) {
    alert("O conteúdo deve conter no mínimo 10 caracteres e apenas letras, espaços, vírgulas e pontos, não deixar espaços extras.")
    return  
  }

  if (!validarAutoria(autoriaSemEspacos)) {
    alert("A autoria deve conter entre 3 e 15 caracteres e apenas letras sem espaços.")
    return
  }

  if (!validarData(data)) {
    alert("A data não pode ser futura")
    return
  }

  const chaveNovoPensamento = `${conteudoSemEspacos.trim().toLowerCase()}-${autoriaSemEspacos.trim().toLowerCase()}`

  if (pensamentosSet.has(chaveNovoPensamento)) {
    alert("Este pensamento já existe. Por favor, insira um pensamento diferente.")
    return
  }



  try {
    if (id) {
      await api.editarPensamento({ id, conteudo, autoria, data })
    } else {
      await api.salvarPensamento({ conteudo, autoria, data })
    }
    ui.renderizarPensamentos()
  } catch (error) {
    alert("Erro ao salvar pensamento")
  }
}

function manipularCancelamento() {
  ui.limparFormulario()
}

async function manipularBusca() {
  const termoBusca = document.querySelector("#campo-busca").value
  try {
    const pensamentosFiltrados = await api.buscarPensamentoPorTermo(termoBusca)
    ui.renderizarPensamentos(pensamentosFiltrados)
  } catch (error) {
    alert("Erro ao realizar busca")
  }
}

function validarData(data) {
  const dataAtual = new Date()
  const  dataInserida = new Date(data)
  return dataInserida <= dataAtual
}