const raw = atob(document.getElementById('payload').textContent.trim());
const snapshot = JSON.parse(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
const palette = {temp:'#d4f47c', dev:'#4bd0bd', browser:'#72b8e4', diagnostic:'#f0bc79', personal:'#b39ae0', other:'#778c9b'};
Vue.createApp({
  data() {
    return {d:snapshot, volume:Object.keys(snapshot.volumes)[0], tab:0, goal:snapshot.goal_gib||8, query:'', filter:'', page:0,
      full:false, fullscreenAvailable:document.fullscreenEnabled, targetMode:'reclaim', diagnostics:false,
      tabs:['空间总览','文件清单','引擎发现','操作审计']};
  },
  mounted(){document.addEventListener('fullscreenchange',()=>{this.full=Boolean(document.fullscreenElement)})},
  computed:{
    disk(){return this.d.volumes[this.volume]},
    used(){return this.disk.total ? Math.round(100*(1-this.disk.free/this.disk.total)) : 0},
    sorted(){return [...this.d.categories].sort((a,b)=>b.size-a.size)},
    total(){return this.sorted.reduce((s,c)=>s+c.size,0)},
    rowsById(){return new Map(this.d.rows.map(row=>[row.id,row]))},
    queue(){return this.d.candidate_index[this.volume]},
    strategy(){
      const ids=this.diagnostics ? [...this.queue.routine,...this.queue.diagnostics] : this.queue.routine;
      const goal=Number.isFinite(this.goal)&&this.goal>0 ? Math.ceil(this.goal*1024**3) : 0;
      const needed=Math.max(0,goal-(this.targetMode==='free'?this.disk.free:0));
      let available=0, suggested=0, count=0;
      const examples=[];
      for(const id of ids){
        const row=this.rowsById.get(id);
        available+=row.size;
        if(suggested<needed){
          suggested+=row.size;
          count++;
          if(examples.length<12) examples.push(row);
        }
      }
      return {needed,available,suggested,count,examples};
    },
    progress(){
      if(!(this.goal>0)) return 0;
      return this.strategy.needed ? Math.min(100,this.strategy.suggested/this.strategy.needed*100) : 100;
    },
    goalText(){
      if(!(this.goal>0)) return '输入大于零的空间目标。';
      if(!this.strategy.needed) return '扫描时的可用空间已达到目标。';
      if(!this.queue.vault_on_volume) return '隔离区位于其他卷，此卷候选暂不可用。';
      const gap=this.strategy.needed-this.strategy.suggested;
      return gap>0 ? '按候选逻辑大小估算，仍差 '+this.fmt(gap)+'。' : '按候选逻辑大小估算，已覆盖目标。';
    },
    hotspots(){return (this.d.insights||[]).filter(item=>item.volume===this.volume)},
    filtered(){
      const term=this.query.trim().toLowerCase();
      return this.d.rows.filter(r=>(!this.filter||r.category===this.filter)
        && (!term||(r.id+' '+r.path).toLowerCase().includes(term))).sort((a,b)=>b.size-a.size);
    },
    pages(){return Math.max(1,Math.ceil(this.filtered.length/25))},
    pageRows(){return this.filtered.slice(this.page*25,(this.page+1)*25)},
    coords(){
      const values=this.d.history.map(p=>p.free), lo=Math.min(...values), hi=Math.max(...values);
      return values.map((v,i)=>[i*540/Math.max(1,values.length-1),hi===lo?44:78-(v-lo)/(hi-lo)*65]);
    },
    points(){return this.coords.map(p=>p.join(',')).join(' ')},
    area(){return 'M0 88 L'+this.coords.map(p=>p.join(' ')).join(' L')+' L540 88 Z'},
    brief(){
      if(this.d.analysis) return this.d.analysis;
      if(!this.total) return '本次范围内没有可统计的普通文件。';
      return this.sorted[0].name+'占用最多，共 '+this.fmt(this.sorted[0].size)+'。扫描时共发现 '+this.fmt(this.d.eligible_bytes)+' 符合隔离条件。占用热点和重复文件需要人工复核。';
    },
    skipText(){return Object.entries(this.d.skips).map(([k,v])=>k+' × '+v).join(' · ')}
  },
  watch:{query(){this.page=0},filter(){this.page=0}},
  methods:{
    async toggleScreen(){
      try{if(document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen()}
      catch{this.fullscreenAvailable=false}
    },
    color(k){return palette[k]},name(k){return this.d.categories.find(c=>c.key===k)?.name||k},
    share(size){return this.total?+(size/this.total*100).toFixed(1):0},
    unit(bytes){const units=['B','KiB','MiB','GiB','TiB'];let n=bytes,i=0;
      while(Math.abs(n)>=1024&&i<units.length-1){n/=1024;i++}
      return [n.toLocaleString('en-US',{maximumFractionDigits:i?2:0}),units[i]]},
    fmt(bytes){return this.unit(bytes).join(' ')},
    date(stamp){return new Date(stamp*1000).toLocaleString('zh-CN',{hour12:false})}
  }
}).mount('#app');

