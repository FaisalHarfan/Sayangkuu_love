(function () {
  const CAT_MAP = {
    matcha: { business_id: 1, category_id: 1, emoji: '🍵', label: 'Matcha' },
    coffee: { business_id: 1, category_id: 2, emoji: '☕', label: 'Coffee' },
    macncheese: { business_id: 2, category_id: 3, emoji: '🧀', label: 'Mac N Cheese' }
  };

  const viewSection = document.getElementById('view-kelola-menu');
  const form = document.getElementById('mm-form');
  const listEl = document.getElementById('mm-list');
  const filterCat = document.getElementById('mm-filter-cat');
  const statusEl = document.getElementById('mm-status');

  const editIdEl = document.getElementById('mm-edit-id');
  const formTitleEl = document.getElementById('mm-form-title');
  const catEl = document.getElementById('mm-category');
  const catPills = document.querySelectorAll('.mm-cat-pill');

  function setActiveCategory(cat) {
    catEl.value = cat || 'matcha';
    catPills.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === catEl.value);
    });
  }

  catPills.forEach((btn) => {
    btn.addEventListener('click', () => setActiveCategory(btn.dataset.cat));
  });
  const nameEl = document.getElementById('mm-name');
  const priceEl = document.getElementById('mm-price');
  const extraPriceEl = document.getElementById('mm-extra-price');
  const dropzone = document.getElementById('mm-dropzone');
  const fileInput = document.getElementById('mm-image-file');
  const previewImg = document.getElementById('mm-image-preview');
  const dropText = document.getElementById('mm-drop-text');
  const imageDataEl = document.getElementById('mm-image-data');
  const cancelEditBtn = document.getElementById('mm-cancel-edit');

  const tabListBtn = document.getElementById('mm-tab-list');
  const tabFormBtn = document.getElementById('mm-tab-form');
  const listPanel = document.getElementById('mm-list-panel');

  function switchTab(tab) {
    const isList = tab === 'list';
    tabListBtn.classList.toggle('active', isList);
    tabFormBtn.classList.toggle('active', !isList);
    listPanel.style.display = isList ? 'flex' : 'none';
    form.hidden = isList;
    form.style.display = isList ? 'none' : 'flex';
  }

  tabListBtn.addEventListener('click', () => switchTab('list'));
  tabFormBtn.addEventListener('click', () => {
    resetForm();
    switchTab('form');
  });

  if (!viewSection) return;

  function setStatus(msg, isError) {
    statusEl.textContent = msg || '';
    statusEl.style.color = isError ? '#dc2626' : '#16a34a';
  }

  function resetForm() {
    editIdEl.value = '';
    if (formTitleEl) formTitleEl.textContent = 'Tambah Menu Baru';
    nameEl.value = '';
    priceEl.value = '';
    extraPriceEl.value = '0';
    imageDataEl.value = '';
    previewImg.src = '';
    previewImg.style.display = 'none';
    dropText.textContent = 'Klik atau tarik gambar ke sini';
    cancelEditBtn.hidden = true;
    setStatus('');
  }

  function handleImageFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      imageDataEl.value = e.target.result;
      previewImg.src = e.target.result;
      previewImg.style.display = 'block';
      dropText.textContent = file.name;
    };
    reader.readAsDataURL(file);
  }

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleImageFile(e.target.files[0]));
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#111827';
  });
  dropzone.addEventListener('dragleave', () => {
    dropzone.style.borderColor = '#cbd5e1';
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.style.borderColor = '#cbd5e1';
    handleImageFile(e.dataTransfer.files[0]);
  });

  function getMenuList() {
    return typeof menuItems !== 'undefined' ? menuItems : [];
  }

  function renderList() {
    const filter = filterCat.value;
    const items = getMenuList().filter((m) => filter === 'all' || m.category === filter);
    listEl.innerHTML = '';

    if (!items.length) {
      listEl.innerHTML = '<div style="font-size:13px;color:#6b7280;padding:12px 0;">Belum ada menu di kategori ini.</div>';
      return;
    }

    items.forEach((item) => {
      const prodInfo = (window.skuProductMap && window.skuProductMap[item.id]) || {};
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid #e5e7eb;border-radius:10px;';

      const left = document.createElement('div');
      left.style.cssText = 'display:flex;align-items:center;gap:10px;min-width:0;';
      const thumb = item.image
        ? `<img src="${item.image}" style="width:36px;height:36px;object-fit:cover;border-radius:8px;">`
        : `<div style="width:36px;height:36px;border-radius:8px;background:#f3f4f6;display:flex;align-items:center;justify-content:center;font-size:18px;">${item.emoji || '🍽️'}</div>`;
      left.innerHTML = `${thumb}<div style="min-width:0;"><div style="font-size:13px;font-weight:600;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</div><div style="font-size:12px;color:#6b7280;">Rp ${Number(item.price || 0).toLocaleString('id-ID')}</div></div>`;

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:6px;flex-shrink:0;';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.textContent = 'Edit';
      editBtn.style.cssText = 'padding:4px 8px;font-size:12px;border-radius:6px;border:1px solid #d1d5db;background:#fff;cursor:pointer;';
      editBtn.onclick = () => {
        editIdEl.value = prodInfo.product_id || '';
        if (formTitleEl) formTitleEl.textContent = 'Edit Menu';
        setActiveCategory(item.category || 'matcha');
        nameEl.value = item.name || '';
        priceEl.value = item.price || 0;
        extraPriceEl.value = '0';
        imageDataEl.value = item.image || '';
        if (item.image) {
          previewImg.src = item.image;
          previewImg.style.display = 'block';
          dropText.textContent = 'Gambar saat ini';
        } else {
          previewImg.style.display = 'none';
          dropText.textContent = 'Klik atau tarik gambar ke sini';
        }
        cancelEditBtn.hidden = false;
        setStatus('');
        switchTab('form');
      };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Hapus';
      delBtn.style.cssText = 'padding:4px 8px;font-size:12px;border-radius:6px;border:1px solid #fecaca;background:#fef2f2;color:#dc2626;cursor:pointer;';
      delBtn.onclick = async () => {
        if (!prodInfo.product_id) {
          setStatus('ID produk tidak ditemukan (pastikan terhubung ke DB).', true);
          return;
        }
        if (!confirm(`Hapus menu "${item.name}"?`)) return;
        try {
          await apiCall('DELETE', `/products/${prodInfo.product_id}`);
          setStatus('Menu berhasil dihapus.', false);
          if (typeof loadInitialDataFromDB === 'function') await loadInitialDataFromDB();
          renderList();
        } catch (err) {
          setStatus(err.message || 'Gagal menghapus menu.', true);
        }
      };

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      row.appendChild(left);
      row.appendChild(actions);
      listEl.appendChild(row);
    });
  }

  const sideLink = document.querySelector('.side-link[data-view="kelola-menu"]');
  if (sideLink) {
    sideLink.addEventListener('click', () => {
      resetForm();
      renderList();
      switchTab('list');
    });
  }
  renderList();

  cancelEditBtn.addEventListener('click', resetForm);
  const filterPills = document.querySelectorAll('#mm-filter-pills .mm-cat-pill');
  filterPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterCat.value = btn.dataset.filter;
      filterPills.forEach((b) => b.classList.toggle('active', b === btn));
      renderList();
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const catKey = catEl.value;
    const catInfo = CAT_MAP[catKey] || CAT_MAP.matcha;
    const basePrice = parseInt(priceEl.value || '0', 10);
    const extraPrice = parseInt(extraPriceEl.value || '0', 10);
    const finalPrice = basePrice + extraPrice;
    const editId = editIdEl.value;

    const payload = {
      business_id: catInfo.business_id,
      category_id: catInfo.category_id,
      name: nameEl.value.trim(),
      base_price: finalPrice,
      emoji: catInfo.emoji,
      image_url: imageDataEl.value || null
    };

    try {
      if (editId) {
        await apiCall('PUT', `/products/${editId}`, payload);
        setStatus('Menu berhasil diperbarui!', false);
      } else {
        payload.sku = `${catKey.toUpperCase()}-${Date.now()}`;
        await apiCall('POST', '/products', payload);
        setStatus('Menu baru berhasil ditambahkan!', false);
      }
      resetForm();
      if (typeof loadInitialDataFromDB === 'function') await loadInitialDataFromDB();
      renderList();
    } catch (err) {
      setStatus(err.message || 'Gagal menyimpan menu.', true);
    }
  });

  // Mobile Bottom Navigation
  const bottomBtns = document.querySelectorAll('.mbn-item[data-bottom-view]');
  bottomBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.bottomView;
      if (typeof showView === 'function') showView(view);
      bottomBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  const bottomProfileBtn = document.getElementById('btn-bottom-profile');
  if (bottomProfileBtn) {
    bottomProfileBtn.addEventListener('click', () => {
      if (typeof showView === 'function') showView('profil');
      document.querySelectorAll('.mbn-item').forEach((b) => b.classList.toggle('active', b === bottomProfileBtn));
      const sInit = document.getElementById('sidebar-user-initials');
      const sName = document.getElementById('sidebar-user-name');
      const sRole = document.getElementById('sidebar-user-role');
      const pInit = document.getElementById('profil-initials');
      const pName = document.getElementById('profil-name');
      const pRole = document.getElementById('profil-role');
      if (sInit && pInit) pInit.textContent = sInit.textContent;
      if (sName && pName) pName.textContent = sName.textContent;
      if (sRole && pRole) pRole.textContent = sRole.textContent;
    });
  }

  const pPin = document.getElementById('btn-profil-pin');
  const pLock = document.getElementById('btn-profil-lock');
  const pLogout = document.getElementById('btn-profil-logout');
  if (pPin) pPin.addEventListener('click', () => document.getElementById('btn-sidebar-pin-setup')?.click());
  if (pLock) pLock.addEventListener('click', () => document.getElementById('btn-sidebar-lock-pin')?.click());
  if (pLogout) pLogout.addEventListener('click', () => document.getElementById('btn-sidebar-logout')?.click());

  // Pengaturan Karyawan
  const empForm = document.getElementById('emp-form');
  const empList = document.getElementById('emp-list');
  const empStatus = document.getElementById('emp-status');
  const empRoleInput = document.getElementById('emp-role');
  const empRolePills = document.querySelectorAll('#emp-role-pills .mm-cat-pill');

  empRolePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (empRoleInput) empRoleInput.value = btn.dataset.empRole;
      empRolePills.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  async function loadEmployees() {
    if (!empList) return;
    try {
      const res = await apiCall('GET', '/users');
      const users = res.data || [];
      empList.innerHTML = '';
      users.forEach((u) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #e5e7eb;border-radius:10px;';
        const displayName = u.full_name || u.name || u.email || 'Karyawan';
        const displayUser = u.username || u.email || '';
        row.innerHTML = `<div style="min-width:0;"><div style="font-size:13px;font-weight:600;color:#111827;">${displayName}</div><div style="font-size:11px;color:#6b7280;">${displayUser}${displayUser ? ' · ' : ''}${u.role || 'kasir'} · ${u.is_active ? 'Aktif' : 'Nonaktif'}</div></div>`;
        if (u.role !== 'owner') {
          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.textContent = u.is_active ? 'Nonaktifkan' : 'Aktifkan';
          toggleBtn.style.cssText = 'padding:4px 8px;font-size:11px;border-radius:6px;border:1px solid #d1d5db;background:#fff;cursor:pointer;flex-shrink:0;';
          toggleBtn.onclick = async () => {
            await apiCall('PATCH', `/users/${u.id}`, { is_active: u.is_active ? 0 : 1 });
            loadEmployees();
          };
          row.appendChild(toggleBtn);
        }
        empList.appendChild(row);
      });
    } catch (_) {
      if (empList) empList.innerHTML = '<div style="font-size:12px;color:#6b7280;">Hanya Owner/Admin yang dapat mengelola karyawan.</div>';
    }
  }

  if (bottomProfileBtn) {
    bottomProfileBtn.addEventListener('click', loadEmployees);
  }

  if (empForm) {
    empForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('emp-name').value.trim();
      const emailOrUser = document.getElementById('emp-email').value.trim();
      const password = document.getElementById('emp-password').value;
      const role = empRoleInput ? empRoleInput.value : 'kasir';
      const isEmail = emailOrUser.includes('@');
      try {
        await apiCall('POST', '/users', {
          full_name: fullName,
          email: isEmail ? emailOrUser : undefined,
          username: isEmail ? undefined : emailOrUser,
          password,
          role
        });
        empForm.reset();
        if (empStatus) {
          empStatus.textContent = 'Karyawan berhasil ditambahkan!';
          empStatus.style.color = '#16a34a';
        }
        loadEmployees();
      } catch (err) {
        if (empStatus) {
          empStatus.textContent = err.message || 'Gagal menambah karyawan.';
          empStatus.style.color = '#dc2626';
        }
      }
    });
  }

  // Discount Pills (menggantikan dropdown Diskon Promo)
  const discountSelect = document.getElementById('discount');
  const discountPills = document.querySelectorAll('#discount-pills .mm-cat-pill');
  if (discountSelect && discountPills.length) {
    discountPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        discountSelect.value = btn.dataset.disc;
        discountSelect.dispatchEvent(new Event('change', { bubbles: true }));
        discountPills.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
  }
})();
