import { Component, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import QRCode from 'qrcode';
import { ScrollAnimateDirective } from '../../shared/directives/scroll-animate.directive';

export type NatalCategory =
  | 'Todos'
  | 'Vasos'
  | 'Bags & Bolsas'
  | 'Acessórios & Kits'
  | 'Sedas & Cones';

export interface NatalProduct {
  id: string;
  name: string;
  category: Exclude<NatalCategory, 'Todos'>;
  image: string;
  oldPrice: number;
  price: number;
  badge: string;
  featured?: boolean;
  highlights: string[];
}

export interface CartItem {
  product: NatalProduct;
  quantity: number;
}

export interface NatalOrder {
  code: string;
  customerName: string;
  notes: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  savings: number;
  createdAt: string;
  qrDataUrl: string;
}

@Component({
  selector: 'app-christmas-click-collect',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollAnimateDirective],
  templateUrl: './christmas-click-collect.component.html',
  styleUrl: './christmas-click-collect.component.scss'
})
export class ChristmasClickCollectComponent implements OnInit {
  readonly WHATSAPP_PHONE = '5511978983661';
  readonly PIX_KEY = '(11) 97898-3661';
  readonly PIX_KEY_RAW = '11978983661';
  readonly STORAGE_KEY = 'alemao_natal_orders';

  readonly categories: NatalCategory[] = [
    'Todos',
    'Vasos',
    'Bags & Bolsas',
    'Acessórios & Kits',
    'Sedas & Cones'
  ];

  readonly products: NatalProduct[] = [
    {
      id: 'bag-sadhu',
      name: 'Bag Sadhu',
      category: 'Bags & Bolsas',
      image: 'images/natal/bag-sadhu.jpg',
      oldPrice: 110.0,
      price: 90.0,
      badge: '⭐ Destaque Presente',
      featured: true,
      highlights: ['Resistente e durável', 'Vários compartimentos', 'Alça regulável']
    },
    {
      id: 'bolsa-expand',
      name: 'Bolsa Expand',
      category: 'Bags & Bolsas',
      image: 'images/natal/bolsa-expand.jpg',
      oldPrice: 55.0,
      price: 35.0,
      badge: '⭐ Destaque Presente',
      featured: true,
      highlights: ['Resistente e durável', 'Vários compartimentos', 'Alça regulável']
    },
    {
      id: 'boneco-et-porta-beck',
      name: 'Boneco ET com Porta Beck (Ivexx)',
      category: 'Acessórios & Kits',
      image: 'images/natal/boneco-et-porta-beck.jpg',
      oldPrice: 160.0,
      price: 130.0,
      badge: '⭐ Destaque Presente',
      featured: true,
      highlights: ['Detalhes incríveis', 'Acompanha Porta Beck', 'Qualidade garantida']
    },
    {
      id: 'bandeja-honey-puff',
      name: 'Bandeja Honey Puff com Tampa',
      category: 'Acessórios & Kits',
      image: 'images/natal/bandeja-honey-puff.jpg',
      oldPrice: 48.5,
      price: 35.0,
      badge: '⭐ Destaque Presente',
      featured: true,
      highlights: ['Com tampa magnética', 'Estampa exclusiva', 'Fácil de limpar']
    },
    {
      id: 'vaso-26cm-barbie',
      name: 'Vaso 26 cm MDI Design',
      category: 'Vasos',
      image: 'images/natal/vaso-26cm-barbie.jpg',
      oldPrice: 120.0,
      price: 55.0,
      badge: '54% OFF',
      highlights: ['Estilo exclusivo', 'Vidro resistente', 'Estoque limitado']
    },
    {
      id: 'vaso-30cm-decorado',
      name: 'Vaso 30 cm Decorado Dourado',
      category: 'Vasos',
      image: 'images/natal/vaso-30cm-decorado.jpg',
      oldPrice: 270.0,
      price: 200.0,
      badge: 'Presente Luxo',
      highlights: ['Elegante', 'Vidro decorado', 'Estoque limitado']
    },
    {
      id: 'vaso-30cm-transparente',
      name: 'Vaso 30 cm Vidro Transparente',
      category: 'Vasos',
      image: 'images/natal/vaso-30cm-transparente.jpg',
      oldPrice: 240.0,
      price: 180.0,
      badge: '25% OFF',
      highlights: ['30 cm clássico', 'Vidro espesso', 'Acabamento premium']
    },
    {
      id: 'fogareiro-ntk-frontier',
      name: 'Fogareiro NTK Frontier Flex Burner',
      category: 'Acessórios & Kits',
      image: 'images/natal/fogareiro-ntk-frontier.jpg',
      oldPrice: 160.0,
      price: 130.0,
      badge: 'Presente Top',
      highlights: ['Ignição automática', 'Controle de chama', 'Aço alta resistência']
    },
    {
      id: 'cone-bem-bolado',
      name: 'Cone Pré Bolado Meia G (3 Cones)',
      category: 'Sedas & Cones',
      image: 'images/natal/cone-bem-bolado.jpg',
      oldPrice: 17.0,
      price: 10.0,
      badge: '41% OFF',
      highlights: ['Bem Bolado Brown / Pop', 'King Size 110mm', 'Caixa com 3 cones']
    },
    {
      id: 'limpador-vaso-flexivel',
      name: 'Limpador de Vaso Flexível',
      category: 'Acessórios & Kits',
      image: 'images/natal/limpador-vaso-flexivel.jpg',
      oldPrice: 32.5,
      price: 25.0,
      badge: 'Praticidade',
      highlights: ['Haste flexível', 'Limpeza profunda', 'Não risca o vidro']
    },
    {
      id: 'porta-piteira-tarja-verde',
      name: 'Porta Piteira Tarja Verde + 2 Piteiras',
      category: 'Acessórios & Kits',
      image: 'images/natal/porta-piteira-tarja-verde.jpg',
      oldPrice: 32.0,
      price: 25.0,
      badge: 'Kit Completo',
      highlights: ['+ 2 piteiras de vidro', 'Proteção e higiene', 'Compacto para levar']
    },
    {
      id: 'seda-papelito-insane',
      name: 'Seda Papelito Insane',
      category: 'Sedas & Cones',
      image: 'images/natal/seda-papelito-insane.jpg',
      oldPrice: 5.5,
      price: 3.0,
      badge: '45% OFF',
      highlights: ['Tamanho 5,5 x 3 cm', 'Made in Brazil', 'Preço especial Natal']
    },
    {
      id: 'seda-raw-golden',
      name: 'Seda RAW Golden Ethereal',
      category: 'Sedas & Cones',
      image: 'images/natal/seda-raw-golden.jpg',
      oldPrice: 54.0,
      price: 39.0,
      badge: 'Ultrafina',
      highlights: ['Queima uniforme', 'Papel ultrafino', 'Cola natural']
    }
  ];

  readonly snowflakes = Array.from({ length: 18 }, (_, i) => i);
  readonly lights = Array.from({ length: 24 }, (_, i) => i);

  selectedCategory = signal<NatalCategory>('Todos');
  cart = signal<CartItem[]>([]);
  isCheckoutOpen = signal(false);
  isSavedOrdersOpen = signal(false);

  customerName = '';
  customerNotes = '';
  formError = signal('');
  pixCopied = signal(false);
  codeCopied = signal(false);
  isGenerating = signal(false);

  activeOrder = signal<NatalOrder | null>(null);
  savedOrders = signal<NatalOrder[]>([]);

  filteredProducts = computed(() => {
    const cat = this.selectedCategory();
    if (cat === 'Todos') return this.products;
    return this.products.filter(p => p.category === cat);
  });

  totalItems = computed(() =>
    this.cart().reduce((sum, item) => sum + item.quantity, 0)
  );

  cartTotal = computed(() =>
    this.cart().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );

  cartSavings = computed(() =>
    this.cart().reduce(
      (sum, item) => sum + (item.product.oldPrice - item.product.price) * item.quantity,
      0
    )
  );

  ngOnInit(): void {
    this.loadSavedOrders();
  }

  selectCategory(cat: NatalCategory): void {
    this.selectedCategory.set(cat);
  }

  getQuantity(productId: string): number {
    return this.cart().find(i => i.product.id === productId)?.quantity ?? 0;
  }

  addToCart(product: NatalProduct): void {
    this.cart.update(items => {
      const existing = items.find(i => i.product.id === product.id);
      if (existing) {
        return items.map(i =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...items, { product, quantity: 1 }];
    });
  }

  decrementItem(productId: string): void {
    this.cart.update(items =>
      items
        .map(i =>
          i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter(i => i.quantity > 0)
    );
  }

  clearCart(): void {
    this.cart.set([]);
  }

  openCheckout(): void {
    this.formError.set('');
    this.activeOrder.set(null);
    this.isSavedOrdersOpen.set(false);
    this.isCheckoutOpen.set(true);
  }

  openSavedOrders(): void {
    this.loadSavedOrders();
    this.isCheckoutOpen.set(false);
    this.isSavedOrdersOpen.set(true);
  }

  closeModals(): void {
    this.isCheckoutOpen.set(false);
    this.isSavedOrdersOpen.set(false);
    this.formError.set('');
  }

  async generateOrder(): Promise<void> {
    const trimmedName = this.customerName.trim();
    if (trimmedName.length < 3) {
      this.formError.set('Informe seu nome completo para validar na retirada.');
      return;
    }

    if (this.cart().length === 0) {
      this.formError.set('Adicione pelo menos um presente na sacola.');
      return;
    }

    this.formError.set('');
    this.isGenerating.set(true);

    try {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const code = `NATAL-${randomDigits}`;
      const items = this.cart().map(i => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.product.price
      }));
      const total = this.cartTotal();
      const savings = this.cartSavings();
      const createdAt = new Date().toLocaleString('pt-BR');

      const itemDetails = items
        .map(
          i =>
            `- ${i.quantity}x ${i.name} (R$ ${this.formatCurrency(
              i.price * i.quantity
            )})`
        )
        .join('\n');

      const qrPayload = [
        '🎄 ALEMÃO TABACARIA - CLICK & COLLECT DE NATAL 🎁',
        `Código de Retirada: ${code}`,
        `Cliente: ${trimmedName}`,
        '',
        'Pedido Completo:',
        itemDetails,
        '',
        `Total no Pix: R$ ${this.formatCurrency(total)}`,
        ...(this.customerNotes.trim()
          ? [`Observação: ${this.customerNotes.trim()}`]
          : []),
        '',
        'Obrigado pela preferência e pela compra na Alemão Tabacaria! Desejamos um Feliz Natal e ótimas festas! ✨'
      ].join('\n');

      const qrDataUrl = await QRCode.toDataURL(qrPayload, {
        width: 260,
        margin: 2,
        color: {
          dark: '#0A0A0A',
          light: '#FFFFFF'
        }
      });

      const order: NatalOrder = {
        code,
        customerName: trimmedName,
        notes: this.customerNotes.trim(),
        items,
        total,
        savings,
        createdAt,
        qrDataUrl
      };

      this.activeOrder.set(order);
      this.saveOrderToStorage(order);
    } catch (err) {
      console.error('Erro ao gerar QR Code do pedido:', err);
      this.formError.set('Não foi possível gerar o QR Code. Tente novamente.');
    } finally {
      this.isGenerating.set(false);
    }
  }

  sendOrderToWhatsApp(order: NatalOrder): void {
    const itemLines = order.items
      .map(
        i =>
          `• ${i.quantity}x ${i.name} — R$ ${this.formatCurrency(i.price * i.quantity)}`
      )
      .join('\n');

    const lines = [
      `🎄 *CLICK & COLLECT DE NATAL — ALEMÃO TABACARIA* 🎁`,
      ``,
      `🔑 *Código de Retirada:* ${order.code}`,
      `👤 *Nome:* ${order.customerName}`,
      ``,
      `*Presentes escolhidos:*`,
      itemLines,
      ``,
      `💰 *Total no Pix:* R$ ${this.formatCurrency(order.total)}`,
      ...(order.notes ? [`📝 *Observação:* ${order.notes}`] : []),
      ``,
      `📎 _Estou enviando o comprovante do Pix logo abaixo para separarem meu pedido!_`
    ];

    const url = `https://wa.me/${this.WHATSAPP_PHONE}?text=${encodeURIComponent(
      lines.join('\n')
    )}`;
    window.open(url, '_blank');
  }

  copyPixKey(): void {
    navigator.clipboard?.writeText(this.PIX_KEY_RAW).then(() => {
      this.pixCopied.set(true);
      setTimeout(() => this.pixCopied.set(false), 2500);
    });
  }

  copyOrderCode(code: string): void {
    navigator.clipboard?.writeText(code).then(() => {
      this.codeCopied.set(true);
      setTimeout(() => this.codeCopied.set(false), 2500);
    });
  }

  downloadQrCode(order: NatalOrder): void {
    const link = document.createElement('a');
    link.href = order.qrDataUrl;
    link.download = `retirada-${order.code.toLowerCase()}.png`;
    link.click();
  }

  startNewOrder(): void {
    this.cart.set([]);
    this.activeOrder.set(null);
    this.customerNotes = '';
    this.closeModals();
  }

  viewSavedOrder(order: NatalOrder): void {
    this.activeOrder.set(order);
    this.isSavedOrdersOpen.set(false);
    this.isCheckoutOpen.set(true);
  }

  formatCurrency(value: number): string {
    return value.toFixed(2).replace('.', ',');
  }

  private loadSavedOrders(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      this.savedOrders.set(raw ? JSON.parse(raw) : []);
    } catch {
      this.savedOrders.set([]);
    }
  }

  private saveOrderToStorage(order: NatalOrder): void {
    try {
      const current = this.savedOrders();
      const updated = [order, ...current].slice(0, 10);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
      this.savedOrders.set(updated);
    } catch (err) {
      console.error('Erro ao salvar pedido de Natal no localStorage', err);
    }
  }
}
