/**
 * 通用弹窗组件 - 卡通风格增强版
 */

export class Modal {
  constructor() {
    this.overlay = null;
  }

  /**
   * 显示弹窗
   * @param {string} title - 标题
   * @param {HTMLElement|string} content - 内容
   * @param {Array} buttons - 按钮配置 [{text, className, onClick}]
   * @param {string} type - 弹窗类型 (property, fate, chance, info, gameover)
   */
  show(title, content, buttons = [], type = 'default') {
    this.hide();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const modal = document.createElement('div');
    modal.className = `modal modal-${type}`;

    // 星星装饰
    const stars = document.createElement('div');
    stars.className = 'modal-stars';
    stars.innerHTML = '✨';
    modal.appendChild(stars);

    // 标题
    const titleEl = document.createElement('div');
    titleEl.className = 'modal-title';
    titleEl.innerHTML = this.getTitleIcon(type) + ' ' + title;
    modal.appendChild(titleEl);

    // 内容
    const contentEl = document.createElement('div');
    contentEl.className = 'modal-content';
    if (typeof content === 'string') {
      contentEl.innerHTML = content;
    } else {
      contentEl.appendChild(content);
    }
    modal.appendChild(contentEl);

    // 按钮
    if (buttons.length > 0) {
      const buttonsEl = document.createElement('div');
      buttonsEl.className = 'modal-buttons';

      buttons.forEach(btnConfig => {
        const btn = document.createElement('button');
        btn.className = `modal-button ${btnConfig.className || 'primary'}`;
        btn.innerHTML = btnConfig.icon ? `${btnConfig.icon} ${btnConfig.text}` : btnConfig.text;
        btn.addEventListener('click', () => {
          if (btnConfig.onClick) {
            btnConfig.onClick();
          }
        });
        buttonsEl.appendChild(btn);
      });

      modal.appendChild(buttonsEl);
    }

    overlay.appendChild(modal);

    // 点击遮罩层关闭（如果只有一个按钮）
    if (buttons.length === 1) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          buttons[0].onClick();
        }
      });
    }

    document.body.appendChild(overlay);
    this.overlay = overlay;
  }

  /**
   * 获取标题图标
   */
  getTitleIcon(type) {
    const icons = {
      property: '<i class="ph ph-house-line"></i>',
      fate: '<i class="ph ph-sparkle"></i>',
      chance: '<i class="ph ph-question"></i>',
      info: '<i class="ph ph-info"></i>',
      gameover: '<i class="ph ph-trophy"></i>',
      jail: '<i class="ph ph-lock-key"></i>',
    };
    return icons[type] || '<i class="ph ph-bell"></i>';
  }

  /**
   * 隐藏弹窗
   */
  hide() {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }
}
