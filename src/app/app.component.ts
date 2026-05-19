import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Cotacao } from './cotacao';
import { CotacaoDolarService } from './cotacaodolar.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  cotacaoAtual = 0;
  cotacaoPorPeriodoLista: Cotacao[] = [];

  // Propriedades para fazer o data-binding com o ecrã
  dataInicialInput: string = '';
  dataFinalInput: string = '';
  apenasMenores: boolean = false;
  maxDate: string = '';

  constructor(
    private cotacaoDolarService: CotacaoDolarService,
    private dateFormat: DatePipe
  ) { }

  ngOnInit() {
    this.inicializarDatas();

    // Procura a cotação atual e trata o retorno que vem dentro de uma lista do Back-end
    this.cotacaoDolarService.getCotacaoAtual().subscribe(res => {
      if (res && res.length > 0) {
        this.cotacaoAtual = res[0].preco;
      }
    });

    this.pesquisar(); // Carrega as cotações do período inicial ao carregar a página
  }

  private inicializarDatas(): void {
    const hoje = new Date();
    const primeiroDiaDoMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    // Formato 'yyyy-MM-dd' é o exigido pelos inputs do tipo date no HTML
    this.dataFinalInput = hoje.toISOString().split('T')[0];
    this.dataInicialInput = primeiroDiaDoMes.toISOString().split('T')[0];
    this.maxDate = hoje.toISOString().split('T')[0]; // Bloqueia datas futuras no calendário nativo
  }

  public pesquisar(): void {
    // 1. Validação de campos obrigatórios
    if (!this.dataInicialInput || !this.dataFinalInput) {
      alert('A data inicial e a data final são obrigatórias!');
      return;
    }

    // 2. Validação: Nenhuma data pode ser maior que a data atual
    const hojeStr = new Date().toISOString().split('T')[0];
    if (this.dataInicialInput > hojeStr || this.dataFinalInput > hojeStr) {
      alert('Nenhuma data pode ser maior que a data atual!');
      return;
    }

    // 3. Validação: Data inicial deve ser menor que data final
    if (this.dataInicialInput > this.dataFinalInput) {
      alert('A data inicial deve ser menor ou igual à data final!');
      return;
    }

    this.cotacaoPorPeriodoLista = [];

    // Formata as datas para o padrão do serviço do Back-end (MM-dd-yyyy)
    const dataInicialFormatada = this.dateFormat.transform(this.dataInicialInput, "MM-dd-yyyy") || '';
    const dataFinalFormatada = this.dateFormat.transform(this.dataFinalInput, "MM-dd-yyyy") || '';

    if (dataInicialFormatada && dataFinalFormatada) {
      // Se a opção de apenas menores estiver ativa, chama o novo endpoint
      if (this.apenasMenores) {
        this.cotacaoDolarService.getCotacoesMenoresAtual(dataInicialFormatada, dataFinalFormatada).subscribe(cotacoes => {
          this.cotacaoPorPeriodoLista = cotacoes;
        });
      } else {
        this.cotacaoDolarService.getCotacaoPorPeriodoFront(dataInicialFormatada, dataFinalFormatada).subscribe(cotacoes => {
          this.cotacaoPorPeriodoLista = cotacoes;
        });
      }
    }


  }

  // Método auxiliar para calcular a diferença no ecrã
  public calcularDiferenca(precoLinha: number): number {
    return precoLinha - this.cotacaoAtual;
  }
}
