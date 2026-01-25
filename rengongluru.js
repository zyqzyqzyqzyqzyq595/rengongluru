/**
 * 基础数据管理 - 高级原型交互系统
 */

const headerModule = {
    init() {
        const updateClock = () => {
            const now = new Date();
            const pad = (v) => String(v).padStart(2, '0');
            const timeStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
            const el = document.getElementById('header-clock');
            if (el) el.innerText = timeStr;
        };
        updateClock();
        setInterval(updateClock, 1000);
    }
};

const manualModule = {
    allRecords: [],
    records: [],
    selectedIds: new Set(),
    currentMode: 'add',
    editingId: null,
    currentPage: 1,
    pageSize: 10,

    init() {
        this.initTimeRange();
        this.generateMockData();
        this.allRecords = [...this.records];
        this.renderTable();
        this.initGlobalClick();
    },

    // --- 模拟数据生成与查询逻辑 (保持不变) ---
    generateMockData() {
        const names = ["张三", "李四", "王五", "赵六", "路平"];
        const types = ["裂缝写实", "出水点", "地质构造", "岩层分界面", "底鼓"];
        const regions = ["北帮", "南帮", "东帮", "西帮"];
        const statuses = ["是", "否"];
        this.records = [];
        for (let i = 0; i < 35; i++) {
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 15));
            const id = Date.now() + i + Math.random();
            this.records.push({
                id: id.toString(),
                time: this.getNowStr(),
                person: names[Math.floor(Math.random() * names.length)],
                type: types[Math.floor(Math.random() * types.length)],
                region: regions[Math.floor(Math.random() * regions.length)],
                status: statuses[Math.floor(Math.random() * statuses.length)],
                desc: "模拟写实数据 " + (i + 1),
                coords: [{ name: 'P1', x: '2450.12', y: '1300.55' }]
            });
        }
    },

    // --- 文件触发逻辑 ---
    triggerGlobalImport() {
        document.getElementById('import-input').click();
    },

    triggerMediaUpload(entryId) {
        document.getElementById(`media-input-${entryId}`).click();
    },

    handleMediaSelect(event, entryId) {
        const file = event.target.files[0];
        if (file) {
            const displayArea = document.getElementById(`upload-text-${entryId}`);
            displayArea.innerHTML = `<span style="color:#1c3d90; font-weight:bold;">📄 ${file.name}</span><br><span style="font-size:12px; color:#999;">点击更换文件</span>`;
        }
    },

    // --- 弹窗逻辑：补全下拉面板、删除限制、文件联动 ---
    openModal(mode, id = null) {
        this.currentMode = mode;
        this.editingId = id;
        const modal = document.getElementById('record-modal');
        const container = document.getElementById('modal-form-container');
        modal.style.display = 'flex';
        container.innerHTML = '';
        const data = id ? this.allRecords.find(r => r.id === id) : null;
        document.getElementById('modal-title').innerText = mode === 'add' ? '新增地质写实录入' : (mode === 'edit' ? '修改记录' : '查看详情');
        document.getElementById('modal-save-btn').style.display = (mode === 'view') ? 'none' : 'block';
        this.addNewEntry(data);
    },

    addNewEntry(data = null) {
        const container = document.getElementById('modal-form-container');
        const entryId = 'entry_' + Math.floor(Math.random() * 100000);
        const isReadonly = this.currentMode === 'view' ? 'disabled' : '';

        const html = `
            <div class="entry-block" id="${entryId}" style="border: 1px solid #ddd; padding: 20px; border-radius: 8px; margin-bottom: 20px; background: #fcfcfc;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; gap: 30px;">
                    <div style="display: flex; flex: 1; justify-content: space-between; align-items: center;">
                        <div class="filter-group">
                            <span>写实时间:</span>
                            <input type="datetime-local" class="map-btn" value="${data ? data.time : this.getNowStr()}" ${isReadonly} style="width:210px;">
                        </div>

                        <div class="filter-group">
                            <span>写实人员:</span>
                            <div style="position:relative; display:inline-block;">
                                <input type="text" class="map-btn" value="${data ? data.person : ''}" placeholder="请选择" ${isReadonly} style="width:110px;" onclick="manualModule.togglePanel('modal-person-${entryId}', event)">
                                <ul id="modal-person-${entryId}" class="custom-select-panel">
                                    <li onclick="manualModule.setModalVal(this, '赵六')">赵六</li>
                                    <li onclick="manualModule.setModalVal(this, '张三')">张三</li>
                                    <li onclick="manualModule.setModalVal(this, '王五')">王五</li>
                                    <li onclick="manualModule.setModalVal(this, '李四')">李四</li>
                                </ul>
                            </div>
                        </div>

                        <div class="filter-group">
                            <span>写实类型:</span>
                            <div style="position:relative; display:inline-block;">
                                <input type="text" class="map-btn" value="${data ? data.type : ''}" placeholder="类型" ${isReadonly} style="width:130px;" onclick="manualModule.togglePanel('modal-type-${entryId}', event)">
                                <ul id="modal-type-${entryId}" class="custom-select-panel">
                                    <li onclick="manualModule.setModalVal(this, '裂缝写实')">裂缝写实</li>
                                    <li onclick="manualModule.setModalVal(this, '出水点')">出水点写实</li>
                                    <li onclick="manualModule.setModalVal(this, '地质构造')">地质构造</li>
                                    <li onclick="manualModule.setModalVal(this, '岩层分界面')">岩层分界面</li>
                                    <li onclick="manualModule.setModalVal(this, '底鼓')">底鼓</li>
                                </ul>
                            </div>
                        </div>

                        <div class="filter-group">
                            <span>区域:</span>
                            <div style="position:relative; display:inline-block;">
                                <input type="text" class="map-btn" value="${data ? data.region : ''}" placeholder="区域" ${isReadonly} style="width:110px;" onclick="manualModule.togglePanel('modal-region-${entryId}', event)">
                                <ul id="modal-region-${entryId}" class="custom-select-panel">
                                    <li onclick="manualModule.setModalVal(this, '北帮')">北帮</li>
                                    <li onclick="manualModule.setModalVal(this, '南帮')">南帮</li>
                                    <li onclick="manualModule.setModalVal(this, '东帮')">东帮</li>
                                    <li onclick="manualModule.setModalVal(this, '西帮')">西帮</li>
                                </ul>
                            </div>
                        </div>

                        <div class="filter-group">
                            <span>是否处理:</span>
                            <div style="position:relative; display:inline-block;">
                                <input type="text" class="map-btn" value="${data ? data.status : ''}" placeholder="是/否" ${isReadonly} style="width:85px;" onclick="manualModule.togglePanel('modal-status-${entryId}', event)">
                                <ul id="modal-status-${entryId}" class="custom-select-panel">
                                    <li onclick="manualModule.setModalVal(this, '是')">是</li>
                                    <li onclick="manualModule.setModalVal(this, '否')">否</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    ${this.currentMode !== 'view' ? `
                        <div style="display: flex; gap: 10px;">
                            <button class="action-btn import-btn" style="width: auto; padding:0 15px;" onclick="manualModule.triggerGlobalImport()">导入文件</button>
                            <button class="action-btn add-btn" style="width:34px;" onclick="manualModule.addNewEntry()">+</button>
                            <button class="action-btn delete-btn" style="width:34px;" onclick="manualModule.removeEntry('${entryId}')">-</button>
                        </div>
                    ` : ''}
                </div>
                <div class="coord-section" style="background: #f0f7ff; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                    <div id="coord-list-${entryId}" style="display: flex; flex-direction: row; flex-wrap: wrap; gap: 12px;"></div>
                </div>
                <div style="display: flex; gap: 20px;">
                    <div style="flex: 1; display: flex; flex-direction: column; gap: 8px;">
                        <span>描述:</span>
                        <textarea style="width: 100%; min-height: 100px; padding: 10px; border: 1px solid #d9d9d9; border-radius: 4px;" ${isReadonly}>${data ? data.desc : ''}</textarea>
                    </div>
                    <div style="flex: 1; display: flex; flex-direction: column; gap: 8px;">
                        <span>上传照片/视频:</span>
                        <div class="upload-placeholder" onclick="manualModule.triggerMediaUpload('${entryId}')">
                            <input type="file" id="media-input-${entryId}" style="display:none;" onchange="manualModule.handleMediaSelect(event, '${entryId}')">
                            <span id="upload-text-${entryId}" style="color:#999; text-align:center;">${data ? '附件已上传' : '+ 点击上传'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
        if (data && data.coords) data.coords.forEach(c => this.addCoordRow(entryId, c));
        else this.addCoordRow(entryId);
    },

    removeEntry(entryId) {
        const blocks = document.querySelectorAll('.entry-block');
        if (blocks.length > 1) document.getElementById(entryId).remove();
        else alert("至少需要保留一条写实录入。");
    },

    addCoordRow(entryId, data = null) {
        const list = document.getElementById(`coord-list-${entryId}`);
        const isReadonly = this.currentMode === 'view' ? 'disabled' : '';
        const rowId = 'row_' + Math.random().toString(36).substr(2, 9);
        const html = `
            <div class="coord-row" id="${rowId}" style="display: flex; gap: 8px; align-items: center; background: #fff; padding: 6px 10px; border-radius: 4px; border: 1px solid #dbeafe;">
                <input type="text" placeholder="点名" class="map-btn" style="width:70px;" value="${data ? data.name : ''}" ${isReadonly}>
                <input type="number" placeholder="X" class="map-btn" style="width:85px;" value="${data ? data.x : ''}" ${isReadonly}>
                <input type="number" placeholder="Y" class="map-btn" style="width:85px;" value="${data ? data.y : ''}" ${isReadonly}>
                ${this.currentMode !== 'view' ? `
                    <button class="action-btn add-btn" style="width:26px; height:26px; min-width:26px;" onclick="manualModule.addCoordRow('${entryId}')">+</button>
                    <button class="action-btn delete-btn" style="width:26px; height:26px; min-width:26px;" onclick="manualModule.removeCoordRow('${entryId}', '${rowId}')">-</button>
                ` : ''}
            </div>
        `;
        list.insertAdjacentHTML('beforeend', html);
    },

    removeCoordRow(entryId, rowId) {
        const list = document.getElementById(`coord-list-${entryId}`);
        if (list.querySelectorAll('.coord-row').length > 1) document.getElementById(rowId).remove();
        else alert("每条记录至少需要一个坐标点。");
    },

    setModalVal(li, val) {
        const input = li.parentElement.previousElementSibling;
        if (input) input.value = val;
        this.closeAllPanels();
    },

/* --- 替换/新增至 manualModule 对象中 --- */

// 1. 替换 handleQuery：支持数组包含逻辑匹配
handleQuery() {
    const personStr = document.getElementById('filter-person').value;
    const typeStr = document.getElementById('filter-geo-type').value;
    const regionStr = document.getElementById('filter-region').value;
    const startTime = document.getElementById('filter-start-time').value;
    const endTime = document.getElementById('filter-end-time').value;

    const selectedPersons = personStr ? personStr.split(',') : [];
    const selectedTypes = typeStr ? typeStr.split(',') : [];
    const selectedRegions = regionStr ? regionStr.split(',') : [];

    this.records = this.allRecords.filter(item => {
        const itemTime = new Date(item.time).getTime();
        const startLimit = startTime ? new Date(startTime).getTime() : 0;
        const endLimit = endTime ? new Date(endTime).getTime() : Infinity;

        const matchTime = itemTime >= startLimit && itemTime <= endLimit;
        const matchPerson = (selectedPersons.length === 0 || selectedPersons.includes('全部')) ? true : selectedPersons.includes(item.person);
        const matchType = (selectedTypes.length === 0 || selectedTypes.includes('全部')) ? true : selectedTypes.includes(item.type);
        const matchRegion = (selectedRegions.length === 0 || selectedRegions.includes('全部')) ? true : selectedRegions.includes(item.region);

        return matchTime && matchPerson && matchType && matchRegion;
    });
    this.currentPage = 1;
    this.renderTable();
},

// 2. 新增 updateInputVal：实时同步勾选内容到输入框
updateInputVal(panelId, inputId) {
    const checkboxes = document.querySelectorAll(`#${panelId} input[type="checkbox"]:checked`);
    const values = Array.from(checkboxes).map(cb => cb.value);
    document.getElementById(inputId).value = values.join(',');
},

// 3. 新增 toggleAllCheckboxes：一键全选或清空
toggleAllCheckboxes(panelId, inputId) {
    const checkboxes = document.querySelectorAll(`#${panelId} input[type="checkbox"]`);
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    checkboxes.forEach(cb => cb.checked = !allChecked);
    this.updateInputVal(panelId, inputId);
},

// 4. 新增 resetQuery：重置所有勾选和输入
resetQuery() {
    document.querySelectorAll('.custom-select-panel input[type="checkbox"]').forEach(cb => cb.checked = false);
    document.getElementById('filter-person').value = '';
    document.getElementById('filter-geo-type').value = '';
    document.getElementById('filter-region').value = '';
    this.initTimeRange();
    this.handleQuery();
},
    renderTable() {
        const tbody = document.getElementById('manual-table-body');
        if (!tbody) return;
        const start = (this.currentPage - 1) * this.pageSize;
        const paged = this.records.slice(start, start + this.pageSize);
        tbody.innerHTML = paged.map((r, i) => `
            <tr>
                <td><input type="checkbox" ${this.selectedIds.has(r.id) ? 'checked' : ''} onchange="manualModule.toggleRow('${r.id}', this.checked)"></td>
                <td>${start + i + 1}</td>
                <td>${r.time.replace('T', ' ')}</td>
                <td>${r.person}</td>
                <td>${r.type}</td>
                <td>${r.region}</td>
                <td>${r.coords.length}</td>
                <td><span style="color: ${r.status === '是' ? '#71C446' : '#f56c6c'}">${r.status}</span></td>
                <td><span class="op-link" onclick="manualModule.openModal('edit', '${r.id}')">修改</span></td>
            </tr>
        `).join('');
        this.renderPagination();
    },

    toggleAll(isChecked) {
        const start = (this.currentPage - 1) * this.pageSize;
        this.records.slice(start, start + this.pageSize).forEach(r => isChecked ? this.selectedIds.add(r.id) : this.selectedIds.delete(r.id));
        this.renderTable();
    },

    toggleRow(id, isChecked) { isChecked ? this.selectedIds.add(id) : this.selectedIds.delete(id); },

    renderPagination() {
        const container = document.getElementById('manual-pagination');
        if (!container) return;
        const total = Math.ceil(this.records.length / this.pageSize);
        container.innerHTML = `
            <button class="pager-btn ${this.currentPage === 1 ? 'disabled' : ''}" onclick="manualModule.changePage(${this.currentPage - 1})">上一页</button>
            <span style="margin: 0 15px; font-size: 13px;">第 ${this.currentPage} / ${total || 1} 页</span>
            <button class="pager-btn ${this.currentPage === total ? 'disabled' : ''}" onclick="manualModule.changePage(${this.currentPage + 1})">下一页</button>
        `;
    },

    changePage(p) { this.currentPage = p; this.renderTable(); },

    togglePanel(id, e) {
        e.stopPropagation();
        this.closeAllPanels();
        const p = document.getElementById(id);
        if (p) p.style.display = 'block';
    },

    closeAllPanels() { document.querySelectorAll('.custom-select-panel').forEach(p => p.style.display = 'none'); },

    initGlobalClick() { document.addEventListener('click', () => this.closeAllPanels()); },

    getNowStr() { return new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16); },

    initTimeRange() {
        const start = document.getElementById('filter-start-time');
        const end = document.getElementById('filter-end-time');
        if (start && end) {
            start.value = this.getNowStr().slice(0, 10) + "T00:00";
            end.value = this.getNowStr();
        }
    },

    // 替换/新增 saveData 函数至 manualModule 对象中
        saveData() {
            const blocks = document.querySelectorAll('.entry-block');
            const newItems = [];

            // 1. 遍历弹窗中的所有录入块获取数据
            blocks.forEach(block => {
                const inputs = block.querySelectorAll('input.map-btn');
                const desc = block.querySelector('textarea').value;

                // 提取坐标点数据
                const coordRows = block.querySelectorAll('.coord-row');
                const coords = Array.from(coordRows).map(row => {
                    const cInputs = row.querySelectorAll('input');
                    return {
                        name: cInputs[0].value,
                        x: cInputs[1].value,
                        y: cInputs[2].value
                    };
                });

                newItems.push({
                    id: this.currentMode === 'edit' ? this.editingId : (Date.now() + Math.random()).toString(),
                    time: inputs[0].value,
                    person: inputs[1].value,
                    type: inputs[2].value,
                    region: inputs[3].value,
                    status: inputs[4].value,
                    desc: desc,
                    coords: coords
                });
            });

            // 2. 根据模式处理数据更新
            if (this.currentMode === 'add') {
                // 核心修改：使用 unshift 将新生成的记录插入到数组最顶端
                this.allRecords.unshift(...newItems);
            } else if (this.currentMode === 'edit' && this.editingId) {
                const index = this.allRecords.findIndex(r => r.id === this.editingId);
                if (index !== -1) {
                    this.allRecords[index] = newItems[0];
                }
            }

            // 3. 界面反馈与刷新
            this.handleQuery(); // 重新过滤并渲染表格，确保新记录出现在第一行
            this.closeModal();
            alert('保存成功！');
        },

    closeModal() { document.getElementById('record-modal').style.display = 'none'; }
};

window.onload = () => {
    headerModule.init();
    manualModule.init();
};