// @vitest-environment jsdom
import {describe,it,expect} from 'vitest'
import {render,screen,fireEvent,waitFor} from '@testing-library/react'
import App from './App'
describe('App local',()=>{it('abre direto, sem tela de login, navega e salva dados localmente',async()=>{
  const errs:any[]=[];const o=console.error;console.error=(...a)=>{errs.push(a);o(...a)}
  render(<App/>)
  await screen.findAllByText('Gerenciamento')
  expect(screen.queryByText(/modo local/i)).toBeNull()
  expect(screen.queryByText('Ajustes',{selector:'span.font-bold'})).toBeNull()
  fireEvent.click(screen.getAllByText('Bancas')[0])
  fireEvent.change(await screen.findByLabelText('Nome'),{target:{value:'Banca Teste'}})
  fireEvent.change(screen.getByLabelText('Saldo (R$)'),{target:{value:'500'}})
  fireEvent.click(screen.getByText('Adicionar banca'))
  await screen.findByText('Banca Teste')
  expect(localStorage.getItem('cltrader:banks')).toContain('Banca Teste')
  for(const t of ['Gerenciamento','Juros','Histórico','Salário','Ajustes','Painel']){fireEvent.click(screen.getAllByText(t)[0]);await waitFor(()=>expect(document.body.textContent).toBeTruthy())}
  expect(errs.filter(e=>String(e[0]).includes('Error')).length).toBe(0)})})
