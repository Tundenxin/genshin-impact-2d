// === FANTASY RPG DIALOGUE BOX, REALM QUESTS & ANCIENT LORE STELES ===

const REALM_QUESTS = {
  q_aetheria: {
    id: 'q_aetheria', realm: 'mondstadt',
    titleVi: 'Ánh Sáng Đền Cổ Aetheria', titleEn: 'Light of Aetheria Temple',
    descVi: 'Khám phá Đền Cổ phía đông nam và đánh bại Lãnh Chúa Kobold Illfang, sau đó vượt Cổng Chuyển Vùng sang Frostvale.',
    descEn: 'Explore the southeastern temple, defeat Illfang the Kobold Lord, and cross the Realm Portal to Frostvale.',
    rewardGems: 480
  },
  q_frostvale: {
    id: 'q_frostvale', realm: 'frostvale',
    titleVi: 'Bí Ẩn Băng Điện Cổ', titleEn: 'Mystery of the Glacial Sanctum',
    descVi: 'Mở khóa Điểm Dịch Chuyển ở Đèo Băng Phương Đông hoặc hạ gục Băng Hoàng Cổ Đại để mở đường tới Ashenveil.',
    descEn: 'Unlock the Eastern Glacial Pass Waypoint or defeat the Frost Sovereign to open the path to Ashenveil.',
    rewardGems: 560
  },
  q_ashenveil: {
    id: 'q_ashenveil', realm: 'ashenveil',
    titleVi: 'Chinh Phục Đại Điện Núi Lửa', titleEn: 'Conquer the Volcanic Sanctum',
    descVi: 'Băng qua Cầu Đá Dung Nham và đánh bại Chúa Tể Tro Tàn tại Đại Điện Núi Lửa.',
    descEn: 'Cross the Magma Stone Bridge and defeat the Ashen Overlord inside the Volcanic Sanctum.',
    rewardGems: 680
  }
};

class RealmDialogueSystem {
  constructor(world) {
    this.world = world;
    this.isOpen = false;
    this.activeQuests = new Set(['q_aetheria']);
    this.completedQuests = new Set();
    this.readSteles = new Set();
    this.currentAction = null;
    this.bindUI();
  }

  saveData() {
    return {
      active: [...this.activeQuests],
      done: [...this.completedQuests],
      steles: [...this.readSteles]
    };
  }

  loadData(d) {
    if (!d) return;
    if (Array.isArray(d.active)) this.activeQuests = new Set(d.active);
    if (Array.isArray(d.done)) this.completedQuests = new Set(d.done);
    if (Array.isArray(d.steles)) this.readSteles = new Set(d.steles);
  }

  bindUI() {
    const closeBtn = document.getElementById('btn-dlg-close');
    const actBtn = document.getElementById('btn-dlg-action');
    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    if (actBtn) actBtn.addEventListener('click', () => {
      if (this.currentAction) this.currentAction();
      this.close();
    });
  }

  open({ speaker, role, text, actionLabel = null, onAction = null }) {
    const box = document.getElementById('rpg-dialogue-box');
    if (!box) return;
    this.isOpen = true;
    this.currentAction = onAction;
    document.getElementById('dlg-speaker').textContent = speaker || 'NPC';
    const roleEl = document.getElementById('dlg-role');
    if (roleEl) roleEl.textContent = role || '';
    document.getElementById('dlg-text').textContent = text || '';
    const actBtn = document.getElementById('btn-dlg-action');
    if (actBtn) {
      if (actionLabel && onAction) {
        actBtn.textContent = actionLabel;
        actBtn.classList.remove('hidden');
      } else {
        actBtn.classList.add('hidden');
      }
    }
    box.classList.remove('hidden');
    pixelAudio.click();
  }

  close() {
    const box = document.getElementById('rpg-dialogue-box');
    if (box) box.classList.add('hidden');
    this.isOpen = false;
    this.currentAction = null;
  }

  completeQuest(qId) {
    const q = REALM_QUESTS[qId];
    if (!q || this.completedQuests.has(qId)) return;
    this.completedQuests.add(qId);
    this.activeQuests.delete(qId);
    this.world.engine.state.primogems += q.rewardGems;
    this.world.engine.save();
    this.world.callbacks.onCurrencyUpdate?.();
    const lang = this.world.engine.state.lang;
    this.world.addFloatingText(this.world.player.x, this.world.player.y - 34, `+${q.rewardGems} Nguyên Thạch!`, '#ffe28a');
    pixelAudio.chest();
    this.world.callbacks.onNotice?.(lang === 'vi'
      ? `✦ Hoàn thành nhiệm vụ: ${q.titleVi} (+${q.rewardGems} Nguyên Thạch)!`
      : `✦ Quest Complete: ${q.titleEn} (+${q.rewardGems} Primogems)!`);
    this.world.atmosphere?.saveWorldState();
  }

  getActiveQuestSummary(realmId, lang) {
    const mapQuest = realmId === 'frostvale' ? 'q_frostvale' : realmId === 'ashenveil' ? 'q_ashenveil' : 'q_aetheria';
    const q = REALM_QUESTS[mapQuest];
    if (!q) return null;
    if (this.completedQuests.has(mapQuest)) {
      return lang === 'vi' ? `✓ Đã chinh phục ${getRealmMeta(realmId)?.titleEn || ''}` : `✓ Conquered ${getRealmMeta(realmId)?.titleEn || ''}`;
    }
    return lang === 'vi' ? `Nhiệm vụ: ${q.titleVi}` : `Quest: ${q.titleEn}`;
  }
}
