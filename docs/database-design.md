## 🗄️ Documentação de Banco de Dados: Justificativa e Modelagem Relacional
Esta documentação detalha as decisões arquiteturais referentes à persistência de dados do sistema da Oficina, a justificativa para a tecnologia escolhida e o detalhamento do modelo de Entidade-Relacionamento (ER).

###  1. Escolha do Banco de Dados: PostgreSQL (via AWS RDS)
A escolha do PostgreSQL como Sistema Gerenciador de Banco de Dados Relacional (SGBDR) foi pautada nas necessidades rigorosas de integridade, rastreabilidade e consistência exigidas pelo domínio de uma oficina mecânica.

**Justificativas Técnicas:**

- Conformidade ACID: Transações financeiras (Orçamentos/Proposals) e movimentações de estoque (StockTransactions) exigem garantias absolutas de que operações simultâneas não causarão inconsistências (ex: vender a mesma peça duas vezes). O PostgreSQL garante que essas transações ocorram de forma atômica e isolada.

- Integridade Referencial: O domínio de negócio é altamente conectado. Uma Ordem de Serviço (Service_Order) depende intrinsecamente de um Veículo, que depende de um Cliente. O modelo relacional com chaves estrangeiras (Foreign Keys) e restrições (Constraints) previne a existência de dados órfãos.

- Ecossistema e Nuvem: O PostgreSQL tem suporte nativo, otimizado e altamente escalável no Amazon RDS, permitindo backups automatizados, replicação e facilidade de integração com a infraestrutura via Terraform construída na Fase 3.

- Compatibilidade com o Prisma ORM: O Prisma oferece suporte de primeira classe ao PostgreSQL, permitindo migrações seguras (Schema Migrations) e tipagem estrita de ponta a ponta com TypeScript/Node.js.

### 2. Diagrama Entidade-Relacionamento (ER)
A representação visual de todas as tabelas, campos e cardinalidades foi desenhada e está mantida ativamente na plataforma Miro.

[🔗 Clique aqui para visualizar o Diagrama ER Completo no Miro](https://miro.com/app/board/uXjVGwy5tfs=/?share_link_id=690176173752)

### 3. Explicação dos Relacionamentos e Domínios

O schema do banco de dados foi dividido em quatro subdomínios principais para facilitar a manutenção e a separação de conceitos:

**3.1. Domínio de Autenticação e Perfis (Identidade)**

Utilizamos o padrão de Herança/Extensão de Entidades para separar dados de login de dados de negócio.

- `User` (Base): Entidade central de autenticação. Armazena email, senha e nível de acesso (`Role`: ADMIN, CLIENT, MECHANIC). Possui relacionamento `1:N` com `RefreshToken` para gestão de sessões.

- `Client` e `Mechanic`: Possuem relacionamento `1:1` com `User`. Dados específicos do cliente (CPF, Telefone) ficam na tabela `Client`, mantendo a tabela `User` enxuta.

- `Address`: Relacionamento `1:1` com `Client`, garantindo que endereços possam ser validados e estruturados de forma independente.

**3.2. Domínio Central da Oficina (Atendimento)**
É o núcleo do sistema, onde os veículos e os serviços acontecem.

- `Vehicle`: Pertence a um cliente (Relacionamento `N:1` com `Client`). Um cliente pode ter vários carros, mas um carro (chassi/placa únicos) pertence a um único cliente.

- `Proposal`: (Orçamento): Relacionado `N:1` a um `Client`. Agrupa valores e descrição do que foi acordado. Pode conter várias Ordens de Serviço.

- `Service_Order` (OS): A entidade mais conectada. Relaciona-se com `Vehicle`, `Mechanic` (quem vai executar) e `Proposal` (orçamento aprovado).

- `Service_Order_Status_History`: Relacionamento `1:N` com `Service_Order`. Decisão Arquitetural: Em vez de ter apenas uma coluna de status na OS, criamos uma tabela de histórico. Isso permite auditoria completa (saber quando a OS mudou de "Recebido" para "Em Andamento").

**3.3. Domínio de Catálogo de Serviços**

- `Service`: O catálogo base da oficina (ex: "Troca de Óleo", "Alinhamento").

- `Service_ServiceOrder`: Tabela pivô/junção `(N:M)`. Uma Ordem de Serviço pode conter vários Serviços, e um Serviço pode estar em várias Ordens de Serviço.

**3.4. Domínio de Estoque e Recursos (Peças)**
Projetado para evitar concorrência desleal e furos de estoque.

- `Resource:` O catálogo de peças físicas (ex: "Filtro de Óleo 15W40")

- `ServiceResources:` Tabela de junção (`N:M`). Define a "receita" de um serviço. Exemplo: O serviço "Troca de Óleo" consome 4 unidades do recurso "Óleo Sintético".

- `Inventory:` Relacionamento `1:1` com `Resource`. Guarda o saldo atual da peça na oficina.

- `StockTransaction` e `StockTransactionItem`: Implementação do padrão Ledger (Livro-Razão). O estoque nunca é alterado magicamente. Toda entrada ou saída de peças (`transactionType: IN / OUT`) gera um registro imutável aqui, garantindo rastreabilidade contábil das peças utilizadas nas manutenções.

### 4. Padrões de Design Aplicados no Schema

- **Identificadores Universais (UUID):** Todas as tabelas utilizam `UUID` (`String @id @default(uuid())`) como Chave Primária. Isso previne ataques de enumeração (onde um usuário tenta adivinhar o ID `1, 2, 3...` na API) e facilita a distribuição de dados em microsserviços.

- **Soft Deletes(`deletedAt`):** Entidades críticas (Client, Mechanic, Vehicle, Service_Order, Resource) implementam exclusão lógica. Os registros não são apagados fisicamente do banco com um `DELETE`, mas sim marcados com uma data de exclusão, mantendo o histórico de faturamento e auditoria intactos.

- **Timestamps Automáticos:** Todas as tabelas possuem `createdAt` e `updatedAt` para rastreabilidade de criação e última modificação a nível de banco de dados.