
// Palavra secreta do jogo (pode ser alterada)
const PALAVRA_SECRETA = 'REACT';

// Estado do jogo
let linhaAtual = 0;
let colunaAtual = 0;
let jogoTerminado = false;

// Arrays para controlar o estado
let tentativas = [];
let letrasUsadas = new Set();

// Inicializar o jogo
function inicializarJogo() {
    // Inicializar array de tentativas
    for (let i = 0; i < 6; i++) {
        tentativas[i] = ['', '', '', '', ''];
    }
    
    // Configurar primeira linha como ativa
    configurarLinhaAtiva(0);
    
    // Adicionar event listeners
    adicionarEventListeners();
    
    console.log('Jogo iniciado! Palavra:', PALAVRA_SECRETA);
}

// Configurar linha ativa
function configurarLinhaAtiva(linha) {
    // Remover classe ativa de todas as linhas
    for (let i = 0; i < 6; i++) {
        const linhaDiv = document.querySelector(`#grade-do-jogo .linha:nth-child(${i + 1})`);
        const inputs = linhaDiv.querySelectorAll('.letra');
        
        inputs.forEach(input => {
            input.classList.remove('ativas');
            if (i > linha) {
                input.classList.add('espera');
            } else if (i < linha) {
                input.classList.remove('espera');
            }
        });
    }
    
    // Adicionar classe ativa na linha atual
    if (linha < 6) {
        const linhaAtiva = document.querySelector(`#grade-do-jogo .linha:nth-child(${linha + 1})`);
        const inputs = linhaAtiva.querySelectorAll('.letra');
        
        inputs.forEach(input => {
            input.classList.add('ativas');
            input.classList.remove('espera');
        });
    }
}

// Adicionar event listeners
function adicionarEventListeners() {
    // Event listener para teclado virtual
    const botoesTeclado = document.querySelectorAll('.teclado');
    botoesTeclado.forEach(botao => {
        botao.addEventListener('click', () => {
            if (!jogoTerminado) {
                adicionarLetra(botao.textContent);
            }
        });
    });
    
    // Event listener para botão DELETE
    const botaoDelete = document.querySelector('.backspace');
    botaoDelete.addEventListener('click', () => {
        if (!jogoTerminado) {
            removerLetra();
        }
    });
    
    // Event listener para botão ENTER
    const botaoEnter = document.querySelector('.enter');
    botaoEnter.addEventListener('click', () => {
        if (!jogoTerminado) {
            submeterTentativa();
        }
    });
    
    // Event listener para teclado físico
    document.addEventListener('keydown', (event) => {
        if (jogoTerminado) return;
        
        const tecla = event.key.toUpperCase();
        
        if (tecla.match(/[A-Z]/) && tecla.length === 1) {
            adicionarLetra(tecla);
        } else if (tecla === 'BACKSPACE') {
            removerLetra();
        } else if (tecla === 'ENTER') {
            submeterTentativa();
        }
    });
}

// Adicionar letra
function adicionarLetra(letra) {
    if (colunaAtual < 5) {
        const input = document.querySelector(`#grade-do-jogo .linha:nth-child(${linhaAtual + 1}) .letra:nth-child(${colunaAtual + 1})`);
        input.value = letra;
        tentativas[linhaAtual][colunaAtual] = letra;
        colunaAtual++;
    }
}

// Remover letra
function removerLetra() {
    if (colunaAtual > 0) {
        colunaAtual--;
        const input = document.querySelector(`#grade-do-jogo .linha:nth-child(${linhaAtual + 1}) .letra:nth-child(${colunaAtual + 1})`);
        input.value = '';
        tentativas[linhaAtual][colunaAtual] = '';
    }
}

// Submeter tentativa
function submeterTentativa() {
    if (colunaAtual !== 5) {
        alert('Complete a palavra antes de submeter!');
        return;
    }
    
    const palavraTentativa = tentativas[linhaAtual].join('');
    
    // Verificar a tentativa
    verificarTentativa(palavraTentativa);
    
    // Verificar se ganhou
    if (palavraTentativa === PALAVRA_SECRETA) {
        jogoTerminado = true;
        setTimeout(() => {
            alert('Parabéns! Você descobriu a palavra!');
        }, 500);
        return;
    }
    
    // Próxima linha
    linhaAtual++;
    colunaAtual = 0;
    
    // Verificar se perdeu
    if (linhaAtual >= 6) {
        jogoTerminado = true;
        setTimeout(() => {
            alert(`Fim de jogo! A palavra era: ${PALAVRA_SECRETA}`);
        }, 500);
        return;
    }
    
    // Configurar próxima linha
    configurarLinhaAtiva(linhaAtual);
}

// Verificar tentativa e colorir
function verificarTentativa(palavraTentativa) {
    const letrasSecretas = PALAVRA_SECRETA.split('');
    const letrasTentativa = palavraTentativa.split('');
    
    // Arrays para controlar as cores
    const cores = new Array(5).fill('ausente');
    const letrasSecretasUsadas = new Array(5).fill(false);
    const letrasTentativaUsadas = new Array(5).fill(false);
    
    // Primeira passada: marcar letras corretas (posição certa)
    for (let i = 0; i < 5; i++) {
        if (letrasTentativa[i] === letrasSecretas[i]) {
            cores[i] = 'correta';
            letrasSecretasUsadas[i] = true;
            letrasTentativaUsadas[i] = true;
        }
    }
    
    // Segunda passada: marcar letras presentes (posição errada)
    for (let i = 0; i < 5; i++) {
        if (!letrasTentativaUsadas[i]) {
            for (let j = 0; j < 5; j++) {
                if (!letrasSecretasUsadas[j] && letrasTentativa[i] === letrasSecretas[j]) {
                    cores[i] = 'presente';
                    letrasSecretasUsadas[j] = true;
                    break;
                }
            }
        }
    }
    
    // Aplicar cores aos inputs
    for (let i = 0; i < 5; i++) {
        const input = document.querySelector(`#grade-do-jogo .linha:nth-child(${linhaAtual + 1}) .letra:nth-child(${i + 1})`);
        input.classList.remove('ativas', 'espera');
        input.classList.add(cores[i]);
        
        // Atualizar teclado virtual
        atualizarTecladoVirtual(letrasTentativa[i], cores[i]);
    }
}

// Atualizar cores do teclado virtual
function atualizarTecladoVirtual(letra, cor) {
    const botoes = document.querySelectorAll('.teclado');
    
    botoes.forEach(botao => {
        if (botao.textContent === letra) {
            // Só atualizar se não for uma cor "melhor"
            if (!botao.classList.contains('correta') && 
                !(botao.classList.contains('presente') && cor === 'ausente')) {
                
                botao.classList.remove('correta', 'presente', 'ausente');
                botao.classList.add(cor);
            }
        }
    });
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', inicializarJogo);
