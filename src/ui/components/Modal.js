/**
 * 通用弹窗组件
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
   */
  show(title, content, buttons = []) {
    this.hide();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const modal = document.createElement('div');
    modal.className = 'modal';

    // 标题
    const titleEl = document.createElement('div');
    titleEl.className = 'modal-title';
    titleEl.textContent = title;
    modal.appendChild(titleEl);

    // 内容
    const contentEl = document.createElement('div');
    contentEl.className = 'modal-content';
    if (typeof content === 'string') {
      contentEl.textContent = content;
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
        btn.textContent = btnConfig.text;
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
   * 隐藏弹窗
   */
  hide() {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }
}
