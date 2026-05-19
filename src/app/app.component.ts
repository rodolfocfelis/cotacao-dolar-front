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

    this.cotacaoDolarService.getCotacaoAtual().subscribe(res => {
      if (res && res.length > 0) {
        this.cotacaoAtual = res[0].preco;
      }
    });

    this.pesquisar();
  }

  private inicializarDatas(): void {
    const hoje = new Date();
    const primeiroDiaDoMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    this.dataFinalInput = hoje.toISOString().split('T')[0];
    this.dataInicialInput = primeiroDiaDoMes.toISOString().split('T')[0];
    this.maxDate = hoje.toISOString().split('T')[0];
  }

  public pesquisar(): void {
    if (!this.dataInicialInput || !this.dataFinalInput) {
      alert('A data inicial e a data final são obrigatórias!');
      return;
    }

    const hojeStr = new Date().toISOString().split('T')[0];

    if (this.dataInicialInput > hojeStr || this.dataFinalInput > hojeStr) {
      alert('Nenhuma data pode ser maior que a data atual!');
      return;
    }

    if (this.dataInicialInput > this.dataFinalInput) {
      alert('A data inicial deve ser menor ou igual à data final!');
      return;
    }

    this.cotacaoPorPeriodoLista = [];

    const dataInicialFormatada = this.dateFormat.transform(this.dataInicialInput, "MM-dd-yyyy") || '';
    const dataFinalFormatada = this.dateFormat.transform(this.dataFinalInput, "MM-dd-yyyy") || '';

    if (dataInicialFormatada && dataFinalFormatada) {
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

  public calcularDiferenca(precoLinha: number): number {
    return precoLinha - this.cotacaoAtual;
  }
}
