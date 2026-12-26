/*
 * decaffeinate suggestions:
 * DS101: Remove unnecessary use of Array.from
 * DS102: Remove unnecessary code created because of implicit returns
 * DS103: Rewrite code to no longer use __guard__, or convert again using --optional-chaining
 * DS206: Consider reworking classes to avoid initClass
 * DS207: Consider shorter variations of null checks
 * Full docs: https://github.com/decaffeinate/decaffeinate/blob/main/docs/suggestions.md
 */

const util = require('sc-util');

let Dialog;
module.exports = (Dialog = (function () {
	Dialog = class Dialog {
		constructor() {
			this.setExitWithEsc = this.setExitWithEsc.bind(this);
			this.backbuttonpressed = this.backbuttonpressed.bind(this);
			this.autofocus = this.autofocus.bind(this);
			this.setzIndex = this.setzIndex.bind(this);
			this.unlockBodyScroll = this.unlockBodyScroll.bind(this);
			this.lockBodyScroll = this.lockBodyScroll.bind(this);
			this.showChanged = this.showChanged.bind(this);
			this.show = this.show.bind(this);
			this.hide = this.hide.bind(this);
			this.click = this.click.bind(this);
			this.keydown = this.keydown.bind(this);
			this.removeWindowEventListeners = this.removeWindowEventListeners.bind(this);
			this.addWindowEventListeners = this.addWindowEventListeners.bind(this);
			this.zoomMousewheel = this.zoomMousewheel.bind(this);
			this.windowPopup = null;
		}

		static initClass() {
			this.prototype.view = __dirname;
			this.prototype.name = 'k-dialog';
			this.prototype.keydownSet = false;
			this.prototype.listener = null;
		}

		destroy() {
			this.removeWindowEventListeners();
			this.unlockBodyScroll();

			if (this.listener) {
				this.model.removeListener('change', this.listener);
			}

			this.listener = null;
			return this.inner = (this.outer = (this.thisdialog = null));
		}

		create() {
			let initZoom = 0;

			if (this.listener) {
				this.model.removeListener('change', this.listener);
			}

			this.listener = this.model.on('change', 'show', this.showChanged);

			const setZoom = () => {
				if (this.thisdialog) {
					this.dom.on("mousewheel", this.thisdialog, this.zoomMousewheel, false);
				} else if (++initZoom < 20) {
					setTimeout(setZoom, 100);		
				}
			};

			setTimeout(setZoom, 300);

			if (this.model.get('show')) {
				return this.show();
			}
		}

		zoomMousewheel(e) {
			// Zoom
			if (e.ctrlKey) {
				e.preventDefault();
				e.stopImmediatePropagation();

				// Increase Zoom?	
				let zoomIn = e.deltaY < 0;
				const doWeWantZoom1 = document.querySelector('email-view') || document.querySelector('.ticket-textbody');
				const doWeWantZoom2 = document.querySelector('.k-prose-content.k-prose-content-doc');

				if (doWeWantZoom1 || doWeWantZoom2) {
					if (doWeWantZoom1) {
						let zoom = this.model.root.get('_p.zoom') || 1.0;
						zoom = zoomIn ? zoom + 0.1 : zoom - 0.1;
						this.model.root.set('_p.zoom', zoom)
						this.model.toast('info', `${Math.round(zoom * 100)}%`)
					}
					else {
						util.changeFontSize(this.model, e);
					}
				}
			}
		}

		removeWindowEventListeners() {
			if (this.windowPopup) {
				util.removeWindowPopup(this.windowPopup);
				this.windowPopup = null;
			}
		}

		// Keep the order of the events on DOM the same as the dialogs are on the screen
		addWindowEventListeners() {
			if (this.windowPopup) {
				return;
			}
			this.windowPopup = util.pushWindowPopup({
				onPopstate: this.backbuttonpressed,
				onKeydown: this.keydown
			});
		}

		backbuttonpressed(e) {
			e.stopImmediatePropagation();
			return this.hide(e, true);
		}

		keydown(e) {
			if (e.key === 'Escape') {

				// if exitWithEsc, exit always with ESC, no matter what
				if ((['INPUT', 'TEXTAREA'].includes(e.target.nodeName) || document.activeElement.isContentEditable) && !this.model.get('exitWithEsc')) {
					return;
				}

				e.stopImmediatePropagation();
				return this.hide();
			}
		}

		click(e) {
			// don't if we are sticly
			if (this.model.get('sticky')) { return; }

			if (__guard__(e != null ? e.target : undefined, x => x.getAttribute('data-hidedialog')) === '1') { return this.hide(e); }
		}

		autofocus() {
			const el = this.inner != null ? this.inner.querySelectorAll('[autofocus]') : undefined;

			if (el != null ? el[0] : undefined) {
				if (el != null) {
					el[0].focus();
				}
				return true;
			}
		}

		setExitWithEsc(v) {
			return this.model.set('exitWithEsc', v);
		}

		setzIndex() {
			// deterrmine correct z-index
			if (this.thisdialog && !this.model.get('static')) {
				let zindex;
				const els = document.querySelectorAll('.k-overlay, .k-popup-wrap');
				let max = 9000;

				for (var el of Array.from(els)) {
					var style = window.getComputedStyle(el);
					var zIndexComputed = style.getPropertyValue('z-index');
					zindex = el.zindex || (zIndexComputed && parseInt(zIndexComputed, 10));
					if (zindex > max) {
						max = zindex;
					}
				}

				this.thisdialog.zindex = max + 1;
				// console.log('this.thisdialog.zindex', this.thisdialog.zindex)
				return this.model.set('zindex', this.thisdialog.zindex);
			}
		}

		lockBodyScroll() {
			if (this.model.get('static') || this.bodyScrollLocked || !document.body) {
				return;
			}

			window.kDialogBodyLockCount = window.kDialogBodyLockCount || 0;

			if (window.kDialogBodyLockCount === 0) {
				document.body.dataset.kDialogOverflow = document.body.style.overflow || '';
				document.body.dataset.kDialogOverscrollBehavior = document.body.style.overscrollBehavior || '';
				document.body.style.overflow = 'hidden';
				document.body.style.overscrollBehavior = 'none';
			}

			window.kDialogBodyLockCount += 1;
			this.bodyScrollLocked = true;
		}

		unlockBodyScroll() {
			if (!this.bodyScrollLocked || !document.body) {
				return;
			}

			window.kDialogBodyLockCount = Math.max((window.kDialogBodyLockCount || 1) - 1, 0);

			if (window.kDialogBodyLockCount === 0) {
				document.body.style.overflow = document.body.dataset.kDialogOverflow || '';
				document.body.style.overscrollBehavior = document.body.dataset.kDialogOverscrollBehavior || '';
				delete document.body.dataset.kDialogOverflow;
				delete document.body.dataset.kDialogOverscrollBehavior;
			}

			this.bodyScrollLocked = false;
		}

		showChanged(val, oldval) {
			if (val) {
				return this.show();
			}
		}

		show(e) {
			e && e.preventDefault();
			e && e.stopPropagation();
			this.addWindowEventListeners();
			this.lockBodyScroll();
			this.setzIndex();

			const focused = this.autofocus();

			// if we didn't autofocus to an element, focus into the pane
			if (!focused && !this.model.get('static') && this.outer) {
				return this.outer.focus();
			}
		}


		hide(e, backbuttonpressed) {
			// Check from the parent if we can hide this dialog
			// TODO: Is there a better way to do this?
			if (this.parent.canHideDialog && !this.parent.canHideDialog(this)) {
				return false;
			}

			if (backbuttonpressed == null) { backbuttonpressed = false; }
			this.removeWindowEventListeners();
			this.unlockBodyScroll();
			if (e) { e.stopPropagation(); }
			document.activeElement.blur();

			if (this.model.get('noanimation')) {
				return this.emit('cancel', backbuttonpressed);
			} else {

				const h = () => {
					this.model.del('hiding');
					return this.emit('cancel', backbuttonpressed);
				};

				this.model.set('hiding', true);
				return setTimeout(h, 180);
			}
		}
	};
	Dialog.initClass();
	return Dialog;
})());

function __guard__(value, transform) {
	return (typeof value !== 'undefined' && value !== null) ? transform(value) : undefined;
}
