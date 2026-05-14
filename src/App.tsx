import { Search, ChevronDown, BookOpen, Layers, Lightbulb } from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

// ============================================
// 1. 数据定义 (PMBOK 6th Edition - 49 Processes)
// ============================================

type ProcessGroup = '启动' | '规划' | '执行' | '监控' | '收尾';
type KnowledgeArea = '整合管理' | '范围管理' | '进度管理' | '成本管理' | '质量管理' | '资源管理' | '沟通管理' | '风险管理' | '采购管理' | '干系人管理';

interface ProcessNode {
  id: string; // 例如 "4.1"
  name: string;
  group: ProcessGroup;
  area: KnowledgeArea;
  inputs: string[];
  tools: string[];
  outputs: string[];
  mnemonic?: string; // 助记
}

type CardType = 'inputs' | 'tools' | 'outputs' | 'groupArea';

interface Flashcard {
  id: string;
  process: ProcessNode;
  type: CardType;
}

// 完整 49 个过程数据 (根据提供的图片和规范整理)
const allProcesses: ProcessNode[] = [
  // --- 整合管理 ---
  { id: '4.1', name: '制定项目章程', group: '启动', area: '整合管理', inputs: ['立项管理文件', '协议', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '人际关系与团队技能', '会议'], outputs: ['项目章程', '假设日志'] },
  { id: '4.2', name: '制定项目管理计划', group: '规划', area: '整合管理', inputs: ['项目章程', '其他过程的输出', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '人际关系与团队技能', '会议'], outputs: ['项目管理计划'] },
  { id: '4.3', name: '指导与管理项目工作', group: '执行', area: '整合管理', inputs: ['项目管理计划', '项目文件', '批准的变更请求', '事业环境因素', '组织过程资产'], tools: ['专家判断', '项目管理信息系统', '会议'], outputs: ['可交付成果', '工作绩效数据', '问题日志', '变更请求', '项目管理计划更新 (任何组件)', '项目文件更新 (活动清单,假设日志,经验教训登记册,需求文件,风险登记册等)', '组织过程资产更新'] },
  { id: '4.4', name: '管理项目知识', group: '执行', area: '整合管理', inputs: ['项目管理计划', '项目文件', '可交付成果', '事业环境因素', '组织过程资产'], tools: ['专家判断', '知识管理', '信息管理', '人际关系与团队技能'], outputs: ['经验教训登记册', '项目管理计划更新 (任何组件)', '组织过程资产更新'] },
  { id: '4.5', name: '监控项目工作', group: '监控', area: '整合管理', inputs: ['项目管理计划', '项目文件', '工作绩效信息', '协议', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据分析', '决策', '会议'], outputs: ['工作绩效报告', '变更请求', '项目管理计划更新 (任何组件)', '项目文件更新 (成本与进度预测,问题日志,经验教训登记册,风险登记册等)'] },
  { id: '4.6', name: '实施整体变更控制', group: '监控', area: '整合管理', inputs: ['项目管理计划', '项目文件', '工作绩效报告', '变更请求', '事业环境因素', '组织过程资产'], tools: ['专家判断', '变更控制工具', '数据分析', '决策', '会议'], outputs: ['批准的变更请求', '项目管理计划更新 (任何组件)', '项目文件更新 (变更日志)'] },
  { id: '4.7', name: '结束项目或阶段', group: '收尾', area: '整合管理', inputs: ['项目章程', '项目管理计划', '项目文件', '验收的可交付成果', '商业文件', '协议', '采购文档', '组织过程资产'], tools: ['专家判断', '数据分析', '会议'], outputs: ['项目文件更新 (经验教训登记册)', '最终产品、服务或成果移交', '最终报告', '组织过程资产更新'] },
  
  // --- 范围管理 ---
  { id: '5.1', name: '规划范围管理', group: '规划', area: '范围管理', inputs: ['项目章程', '项目管理计划', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据分析', '会议'], outputs: ['范围管理计划', '需求管理计划'] },
  { id: '5.2', name: '收集需求', group: '规划', area: '范围管理', inputs: ['项目章程', '项目管理计划', '项目文件', '商业文件', '协议', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '决策', '数据表现', '人际关系与团队技能', '系统交互图', '原型法'], outputs: ['需求文件', '需求跟踪矩阵'] },
  { id: '5.3', name: '定义范围', group: '规划', area: '范围管理', inputs: ['项目章程', '项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据分析', '决策', '人际关系与团队技能', '产品分析'], outputs: ['项目范围说明书', '项目文件更新 (假设日志,需求文件,需求跟踪矩阵)'] },
  { id: '5.4', name: '创建WBS', group: '规划', area: '范围管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '分解'], outputs: ['范围基准', '项目文件更新 (假设日志,需求文件)'] },
  { id: '5.5', name: '确认范围', group: '监控', area: '范围管理', inputs: ['项目管理计划', '项目文件', '核实的可交付成果', '工作绩效数据'], tools: ['检查', '决策'], outputs: ['验收的可交付成果', '工作绩效信息', '变更请求', '项目文件更新 (经验教训登记册,需求文件,需求跟踪矩阵)'] },
  { id: '5.6', name: '控制范围', group: '监控', area: '范围管理', inputs: ['项目管理计划', '项目文件', '工作绩效数据', '组织过程资产'], tools: ['数据分析'], outputs: ['工作绩效信息', '变更请求', '项目管理计划更新 (范围基准,进度基准,成本基准等)', '项目文件更新 (经验教训登记册,需求文件,需求跟踪矩阵)'] },

  // --- 进度管理 ---
  { id: '6.1', name: '规划进度管理', group: '规划', area: '进度管理', inputs: ['项目章程', '项目管理计划', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据分析', '会议'], outputs: ['进度管理计划'] },
  { id: '6.2', name: '定义活动', group: '规划', area: '进度管理', inputs: ['项目管理计划', '事业环境因素', '组织过程资产'], tools: ['专家判断', '分解', '滚动式规划', '会议'], outputs: ['活动清单', '活动属性', '里程碑清单', '变更请求', '项目管理计划更新 (进度基准,成本基准)'] },
  { id: '6.3', name: '排列活动顺序', group: '规划', area: '进度管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['紧前关系绘图法', '确定和整合依赖关系', '提前量和滞后量', '项目管理信息系统'], outputs: ['项目进度网络图', '项目文件更新 (活动属性,活动清单,假设日志,里程碑清单)'] },
  { id: '6.4', name: '估算活动持续时间', group: '规划', area: '进度管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '类比估算', '参数估算', '三点估算', '自下而上估算', '数据分析', '决策', '会议'], outputs: ['持续时间估算', '估算依据', '项目文件更新 (活动属性,假设日志,经验教训登记册)'] },
  { id: '6.5', name: '制定进度计划', group: '规划', area: '进度管理', inputs: ['项目管理计划', '项目文件', '协议', '事业环境因素', '组织过程资产'], tools: ['进度网络分析', '关键路径法', '资源优化', '数据分析', '提前量和滞后量', '进度压缩', '项目管理信息系统', '敏捷或适应型发布规划'], outputs: ['进度基准', '项目进度计划', '进度数据', '项目日历', '变更请求', '项目管理计划更新 (进度管理计划,成本基准)', '项目文件更新 (活动属性,假设日志,估算依据等)'] },
  { id: '6.6', name: '控制进度', group: '监控', area: '进度管理', inputs: ['项目管理计划', '项目文件', '工作绩效数据', '组织过程资产'], tools: ['数据分析', '关键路径法', '项目管理信息系统', '资源优化', '提前量和滞后量', '进度压缩'], outputs: ['工作绩效信息', '进度预测', '变更请求', '项目管理计划更新 (进度管理计划,进度基准,成本基准等)', '项目文件更新 (假设日志,估算依据,项目进度计划等)'] },

  // --- 成本管理 ---
  { id: '7.1', name: '规划成本管理', group: '规划', area: '成本管理', inputs: ['项目章程', '项目管理计划', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据分析', '会议'], outputs: ['成本管理计划'] },
  { id: '7.2', name: '估算成本', group: '规划', area: '成本管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '类比估算', '参数估算', '自下而上估算', '三点估算', '数据分析', '项目管理信息系统', '决策'], outputs: ['成本估算', '估算依据', '项目文件更新 (假设日志,经验教训登记册,风险登记册)'] },
  { id: '7.3', name: '制定预算', group: '规划', area: '成本管理', inputs: ['项目管理计划', '项目文件', '商业文件', '协议', '事业环境因素', '组织过程资产'], tools: ['专家判断', '成本汇总', '数据分析', '历史信息审核', '资金限制平衡', '融资'], outputs: ['成本基准', '项目资金需求', '项目文件更新 (成本估算,项目进度计划,风险登记册)'] },
  { id: '7.4', name: '控制成本', group: '监控', area: '成本管理', inputs: ['项目管理计划', '项目文件', '项目资金需求', '工作绩效数据', '组织过程资产'], tools: ['专家判断', '数据分析', '完工尚需绩效指数 (TCPI)', '项目管理信息系统'], outputs: ['工作绩效信息', '成本预测', '变更请求', '项目管理计划更新 (成本管理计划,成本基准,绩效测量基准)', '项目文件更新 (假设日志,估算依据,成本估算等)'] },

  // --- 质量管理 ---
  { id: '8.1', name: '规划质量管理', group: '规划', area: '质量管理', inputs: ['项目章程', '项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '决策', '数据表现', '测试与检查的规划', '会议'], outputs: ['质量管理计划', '质量测量指标', '项目管理计划更新 (风险管理计划,范围基准)', '项目文件更新 (经验教训登记册,风险登记册等)'] },
  { id: '8.2', name: '管理质量', group: '执行', area: '质量管理', inputs: ['项目管理计划', '项目文件', '组织过程资产'], tools: ['数据收集', '数据分析', '决策', '数据表现', '审计', '面向X的设计', '问题解决', '质量改进方法'], outputs: ['质量报告', '测试与评估文件', '变更请求', '项目管理计划更新 (质量管理计划,基准类组件)', '项目文件更新 (问题日志,经验教训登记册等)'] },
  { id: '8.3', name: '控制质量', group: '监控', area: '质量管理', inputs: ['项目管理计划', '项目文件', '批准的变更请求', '可交付成果', '工作绩效数据', '事业环境因素', '组织过程资产'], tools: ['数据收集', '数据分析', '检查', '测试/产品评估', '数据表现', '会议'], outputs: ['质量控制测量结果', '核实的可交付成果', '工作绩效信息', '变更请求', '项目管理计划更新 (质量管理计划)', '项目文件更新 (问题日志,测试与评估文件等)'] },

  // --- 资源管理 ---
  { id: '9.1', name: '规划资源管理', group: '规划', area: '资源管理', inputs: ['项目章程', '项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据表现', '组织理论', '会议'], outputs: ['资源管理计划', '团队章程', '项目文件更新 (假设日志,风险登记册)'] },
  { id: '9.2', name: '估算活动资源', group: '规划', area: '资源管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '自下而上估算', '类比估算', '参数估算', '数据分析', '项目管理信息系统', '会议'], outputs: ['资源需求', '估算依据', '资源分解结构', '项目文件更新 (活动属性,假设日志等)'] },
  { id: '9.3', name: '获取资源', group: '执行', area: '资源管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['决策', '人际关系与团队技能', '预分派', '虚拟团队'], outputs: ['物质资源分配单', '项目团队派工单', '资源日历', '变更请求', '项目管理计划更新 (资源管理计划,成本基准)', '项目文件更新 (项目进度计划,资源分解结构等)', '事业环境因素更新', '组织过程资产更新'] },
  { id: '9.4', name: '建设团队', group: '执行', area: '资源管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['集中办公', '虚拟团队', '沟通技术', '人际关系与团队技能', '认可与奖励', '培训', '个人和团队评估', '会议'], outputs: ['团队绩效评价', '变更请求', '项目管理计划更新 (资源管理计划)', '项目文件更新 (经验教训登记册,团队章程等)', '事业环境因素更新', '组织过程资产更新'] },
  { id: '9.5', name: '管理团队', group: '执行', area: '资源管理', inputs: ['项目管理计划', '项目文件', '工作绩效报告', '团队绩效评价', '事业环境因素', '组织过程资产'], tools: ['人际关系与团队技能', '项目管理信息系统'], outputs: ['变更请求', '项目管理计划更新 (资源管理计划,进度管理计划等)', '项目文件更新 (问题日志,项目团队派工单等)', '事业环境因素更新'] },
  { id: '9.6', name: '控制资源', group: '监控', area: '资源管理', inputs: ['项目管理计划', '项目文件', '工作绩效数据', '协议', '组织过程资产'], tools: ['数据分析', '问题解决', '人际关系与团队技能', '项目管理信息系统'], outputs: ['工作绩效信息', '变更请求', '项目管理计划更新 (资源管理计划,进度基准,成本基准)', '项目文件更新 (假设日志,问题日志,物质资源分配单等)'] },

  // --- 沟通管理 ---
  { id: '10.1', name: '规划沟通管理', group: '规划', area: '沟通管理', inputs: ['项目章程', '项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '沟通需求分析', '沟通技术', '沟通模型', '沟通方法', '人际关系与团队技能', '数据表现', '会议'], outputs: ['沟通管理计划', '项目管理计划更新 (干系人参与计划)', '项目文件更新 (项目进度计划,干系人登记册)'] },
  { id: '10.2', name: '管理沟通', group: '执行', area: '沟通管理', inputs: ['项目管理计划', '项目文件', '工作绩效报告', '事业环境因素', '组织过程资产'], tools: ['沟通技术', '沟通方法', '人际关系与团队技能', '项目管理信息系统', '项目报告', '会议'], outputs: ['项目沟通记录', '项目管理计划更新 (沟通管理计划,干系人参与计划)', '项目文件更新 (问题日志,干系人登记册等)', '组织过程资产更新'] },
  { id: '10.3', name: '监督沟通', group: '监控', area: '沟通管理', inputs: ['项目管理计划', '项目文件', '工作绩效数据', '事业环境因素', '组织过程资产'], tools: ['专家判断', '项目管理信息系统', '数据表现', '人际关系与团队技能', '会议'], outputs: ['工作绩效信息', '变更请求', '项目管理计划更新 (沟通管理计划,干系人参与计划)', '项目文件更新 (问题日志,经验教训登记册等)'] },

  // --- 风险管理 ---
  { id: '11.1', name: '规划风险管理', group: '规划', area: '风险管理', inputs: ['项目章程', '项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据分析', '会议'], outputs: ['风险管理计划'] },
  { id: '11.2', name: '识别风险', group: '规划', area: '风险管理', inputs: ['项目管理计划', '项目文件', '协议', '采购文档', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '人际关系与团队技能', '提示清单', '会议'], outputs: ['风险登记册', '风险报告', '项目文件更新 (假设日志,问题日志等)'] },
  { id: '11.3', name: '实施定性风险分析', group: '规划', area: '风险管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '人际关系与团队技能', '风险分类', '数据表现', '会议'], outputs: ['项目文件更新 (假设日志,问题日志,风险登记册等)'] },
  { id: '11.4', name: '实施定量风险分析', group: '规划', area: '风险管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '人际关系与团队技能', '不确定性表现方式', '数据分析'], outputs: ['项目文件更新 (风险报告)'] },
  { id: '11.5', name: '规划风险应对', group: '规划', area: '风险管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '人际关系与团队技能', '威胁应对策略', '机会应对策略', '应急应对策略', '整体项目风险应对策略', '数据分析', '决策'], outputs: ['变更请求', '项目管理计划更新 (进度与成本管理计划,各类基准等)', '项目文件更新 (成本预测,项目进度计划,风险登记册等)'] },
  { id: '11.6', name: '实施风险应对', group: '执行', area: '风险管理', inputs: ['项目管理计划', '项目文件', '组织过程资产'], tools: ['专家判断', '人际关系与团队技能', '项目管理信息系统'], outputs: ['变更请求', '项目文件更新 (问题日志,项目团队派工单,风险登记册等)'] },
  { id: '11.7', name: '监督风险', group: '监控', area: '风险管理', inputs: ['项目管理计划', '项目文件', '工作绩效数据', '工作绩效报告'], tools: ['数据分析', '审计', '会议'], outputs: ['工作绩效信息', '变更请求', '项目管理计划更新 (任何组件)', '项目文件更新 (假设日志,风险登记册,风险报告等)', '组织过程资产更新'] },

  // --- 采购管理 ---
  { id: '12.1', name: '规划采购管理', group: '规划', area: '采购管理', inputs: ['项目章程', '商业文件', '项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '供方选择分析', '会议'], outputs: ['采购管理计划', '采购策略', '招标文件', '采购工作说明书', '供方选择标准', '自制或外购决策', '独立成本估算', '变更请求', '项目文件更新 (风险登记册,干系人登记册等)', '组织过程资产更新'] },
  { id: '12.2', name: '实施采购', group: '执行', area: '采购管理', inputs: ['项目管理计划', '项目文件', '采购文档', '卖方建议书', '事业环境因素', '组织过程资产'], tools: ['专家判断', '广告', '投标人会议', '数据分析', '人际关系与团队技能'], outputs: ['选定的卖方', '协议', '变更请求', '项目管理计划更新 (需求与采购管理计划,各种基准等)', '项目文件更新 (需求跟踪矩阵,干系人登记册等)', '组织过程资产更新'] },
  { id: '12.3', name: '控制采购', group: '监控', area: '采购管理', inputs: ['项目管理计划', '项目文件', '协议', '采购文档', '批准的变更请求', '工作绩效数据', '事业环境因素', '组织过程资产'], tools: ['专家判断', '索赔管理', '数据分析', '检查', '审计'], outputs: ['采购关闭', '工作绩效信息', '采购文档更新', '变更请求', '项目管理计划更新 (采购管理计划,成本基准等)', '项目文件更新 (风险登记册,干系人登记册等)', '组织过程资产更新'] },

  // --- 干系人管理 ---
  { id: '13.1', name: '识别干系人', group: '启动', area: '干系人管理', inputs: ['项目章程', '商业文件', '项目管理计划', '项目文件', '协议', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '数据表现', '会议'], outputs: ['干系人登记册', '变更请求', '项目管理计划更新 (需求与沟通管理计划等)', '项目文件更新 (假设日志,问题日志等)'] },
  { id: '13.2', name: '规划干系人参与', group: '规划', area: '干系人管理', inputs: ['项目章程', '项目管理计划', '项目文件', '协议', '事业环境因素', '组织过程资产'], tools: ['专家判断', '数据收集', '数据分析', '决策', '数据表现', '会议'], outputs: ['干系人参与计划'] },
  { id: '13.3', name: '管理干系人参与', group: '执行', area: '干系人管理', inputs: ['项目管理计划', '项目文件', '事业环境因素', '组织过程资产'], tools: ['专家判断', '沟通技能', '人际关系与团队技能', '基本规则', '会议'], outputs: ['变更请求', '项目管理计划更新 (沟通管理计划,干系人参与计划)', '项目文件更新 (变更日志,问题日志,干系人登记册等)'] },
  { id: '13.4', name: '监督干系人参与', group: '监控', area: '干系人管理', inputs: ['项目管理计划', '项目文件', '工作绩效数据', '事业环境因素', '组织过程资产'], tools: ['数据分析', '决策', '数据表现', '沟通技能', '人际关系与团队技能', '会议'], outputs: ['工作绩效信息', '变更请求', '项目管理计划更新 (资源与沟通管理计划,干系人参与计划)', '项目文件更新 (问题日志,风险登记册,干系人登记册等)'] },
];

const knowledgeAreas: KnowledgeArea[] = ['整合管理', '范围管理', '进度管理', '成本管理', '质量管理', '资源管理', '沟通管理', '风险管理', '采购管理', '干系人管理'];
const processGroups: ProcessGroup[] = ['启动', '规划', '执行', '监控', '收尾'];

// ============================================
// 2. 界面组件定义
// ============================================

function ReferenceItem({ title, details, count }: { title: string, details: string[], count?: number }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="mb-1 border border-slate-700/50 rounded bg-slate-800/30">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-2 text-left hover:bg-slate-700/50 transition-colors"
      >
        <span className="text-[11px] font-semibold text-slate-300">{title} {count ? `(${count})` : ''}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <ChevronDown size={14} className="text-slate-500" />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-2 pb-2 text-[10px] text-slate-400 space-y-1">
              {details.map((item, i) => (
                <div key={i} className="pl-2 border-l border-slate-600/50 py-0.5">{item}</div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// 手风琴过程卡片 (展示具体的 ITTO)
const ProcessCard: React.FC<{ process: ProcessNode }> = ({ process }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`mb-2 border border-slate-200 rounded bg-white flex flex-col transition-all overflow-hidden ${isOpen ? 'shadow-sm' : ''}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 border-b border-transparent hover:bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between text-left"
      >
        <div className="flex items-center flex-wrap gap-2">
          <span className="text-indigo-600 font-bold text-sm">{process.id} {process.name}</span>
          <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-semibold uppercase whitespace-nowrap">
            {process.group}过程组
          </span>
          <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-600 text-[10px] uppercase font-semibold whitespace-nowrap">
            {process.area}
          </span>
        </div>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} className="text-slate-400 mt-2 sm:mt-0 self-end sm:self-auto">
          <ChevronDown size={16} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-100 bg-white">
              
              {/* 输入 Inputs */}
              <div className="flex-1 p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">输入 (Inputs)</h3>
                </div>
                <ul className="space-y-2">
                  {process.inputs.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-xs text-slate-300 mr-2 font-mono">{(idx + 1).toString().padStart(2, '0')}.</span>
                      <div className="text-xs text-slate-600">{item}</div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 工具与技术 Tools & Techniques */}
              <div className="flex-1 p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full"></div>
                  <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">工具与技术 (T&T)</h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-600">
                  {process.tools.map((item, idx) => (
                    <li key={idx} className="p-2 border border-slate-100 rounded bg-slate-50">
                      <span className="font-bold block text-[10px] text-slate-800">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 输出 Outputs */}
              <div className="flex-1 p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  <h3 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">输出 (Outputs)</h3>
                </div>
                <div className="space-y-3">
                  {process.outputs.map((item, idx) => (
                    <div key={idx} className={`p-3 border rounded-lg ${item.includes('更新') ? 'border-slate-200 bg-white' : 'border-green-100 bg-green-50'}`}>
                      <span className={`font-bold text-xs block ${item.includes('更新') ? 'text-slate-500 italic' : 'text-green-800'}`}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
            
            {process.mnemonic && (
              <div className="m-4 mt-0 p-3 bg-slate-50 border border-slate-200 rounded text-xs text-slate-600">
                <span className="font-bold text-indigo-600 mr-2">助记:</span>{process.mnemonic}
              </div>
            )}
            <div className="p-2 bg-slate-50 border-t border-slate-200 text-[10px] text-slate-400 flex justify-between">
              <span>过程类别: {process.area} &gt; {process.group}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 组合卡片容器 (显示知识域或过程组)
const SectionGroup: React.FC<{ title: string, icon: React.ReactNode, processes: ProcessNode[], defaultOpen?: boolean }> = ({ title, icon, processes, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  if (processes.length === 0) return null;

  return (
    <div className="mb-4 bg-white border border-slate-200 rounded">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-100"
      >
        <div className="flex items-center gap-3">
          <div className="text-indigo-600">
            {icon}
          </div>
          <h2 className="text-sm font-bold text-slate-800">{title} <span className="text-slate-500 text-xs font-normal ml-2">({processes.length} 个过程)</span></h2>
        </div>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} className="text-slate-400 p-1">
          <ChevronDown size={18} />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 bg-slate-50/50">
              {processes.map(proc => <ProcessCard key={proc.id} process={proc} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const getTypeLabel = (type: CardType) => {
  switch (type) {
    case 'inputs': return '输入 (Inputs) 是什么？';
    case 'tools': return '工具与技术 (T&T) 有哪些？';
    case 'outputs': return '输出 (Outputs) 是什么？';
    case 'groupArea': return '属于哪个知识领域和过程组？';
  }
}

const getTypeColor = (type: CardType) => {
  switch (type) {
    case 'inputs': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    case 'tools': return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'outputs': return 'text-green-600 bg-green-50 border-green-200';
    case 'groupArea': return 'text-amber-600 bg-amber-50 border-amber-200';
  }
}

const AnkiMode: React.FC<{ processes: ProcessNode[] }> = ({ processes }) => {
  const [deck, setDeck] = useState<Flashcard[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [learnedCount, setLearnedCount] = useState(0);

  useEffect(() => {
    const cards: Flashcard[] = [];
    processes.forEach(p => {
      cards.push({ id: `${p.id}-groupArea`, process: p, type: 'groupArea' });
      if (p.inputs.length > 0) cards.push({ id: `${p.id}-inputs`, process: p, type: 'inputs' });
      if (p.tools.length > 0) cards.push({ id: `${p.id}-tools`, process: p, type: 'tools' });
      if (p.outputs.length > 0) cards.push({ id: `${p.id}-outputs`, process: p, type: 'outputs' });
    });
    setDeck(cards.sort(() => Math.random() - 0.5));
    setShowAnswer(false);
    setLearnedCount(0);
  }, [processes]);

  const currentCard = deck.length > 0 ? deck[0] : null;

  const handleAnswer = (quality: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentCard) return;
    
    let newDeck = [...deck];
    const card = newDeck.shift()!;
    
    switch (quality) {
      case 'again':
        newDeck.splice(Math.min(2, newDeck.length), 0, card);
        break;
      case 'hard':
        newDeck.splice(Math.min(6, newDeck.length), 0, card);
        break;
      case 'good':
        newDeck.splice(Math.min(20, newDeck.length), 0, card);
        setLearnedCount(l => l + 1);
        break;
      case 'easy':
        newDeck.push(card);
        setLearnedCount(l => l + 1);
        break;
    }
    
    setDeck(newDeck);
    setShowAnswer(false);
  };

  if (!currentCard) {
     return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
         <Lightbulb className="w-12 h-12 text-slate-300 mb-4" />
         <p className="text-slate-500 font-medium">恭喜！你已掌握大部分知识卡片。</p>
      </div>
     )
  }

  const { process, type } = currentCard;

  return (
    <div className="flex-1 flex flex-col items-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl mb-4 flex justify-between items-center text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded shadow-sm border border-slate-200">
        <span>待复习卡片: {deck.length} 张</span>
        <span>已斩获: <span className="text-indigo-600 font-bold">{learnedCount}</span> 知识点</span>
      </div>

      <div className="flex-1 w-full max-w-2xl flex flex-col items-center relative perspective-1000">
        <motion.div 
          key={currentCard.id}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          className="w-full bg-white rounded shadow-sm border border-slate-200 overflow-hidden flex flex-col min-h-[500px]"
        >
          {/* Card Header / Front */}
          <div className="p-8 pb-4 flex-1 flex flex-col items-center justify-center text-center shrink-0">
            <div className="text-slate-400 font-mono font-bold tracking-widest mb-2">{process.id}</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-6">{process.name}</h2>
            <div className={`px-4 py-2 rounded border text-[13px] font-bold shadow-sm ${getTypeColor(type)}`}>
              {getTypeLabel(type)}
            </div>
          </div>

          {/* Card Answer / Back */}
          <div className="flex-1 p-8 pt-4 border-t border-slate-100 bg-slate-50 overflow-y-auto w-full min-h-[50%]">
            {!showAnswer ? (
              <div 
                className="w-full h-full flex flex-col items-center justify-center cursor-pointer group"
                onClick={() => setShowAnswer(true)}
              >
                <div className="p-4 bg-white rounded-full shadow-sm mb-3 group-hover:shadow border border-slate-200 group-hover:border-indigo-200 group-hover:text-indigo-600 transition-all text-slate-400">
                  <Lightbulb size={24} />
                </div>
                <span className="text-slate-400 group-hover:text-indigo-500 transition-colors font-medium">点击查看答案</span>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                className="w-full h-full"
              >
                {type === 'groupArea' ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <div className="text-sm bg-white border border-slate-200 px-6 py-3 rounded shadow-sm text-slate-700 w-full text-center">
                      领域：<span className="font-bold text-slate-900">{process.area}</span>
                    </div>
                    <div className="text-sm bg-white border border-slate-200 px-6 py-3 rounded shadow-sm text-slate-700 w-full text-center">
                      过程组：<span className="font-bold text-slate-900">{process.group}过程组</span>
                    </div>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {(process[type] as string[]).map((item, idx) => (
                      <li key={idx} className="flex items-start bg-white p-3 rounded border border-slate-200 shadow-sm">
                        <span className="text-indigo-500 font-mono font-bold mr-3 mt-0.5 text-xs">{(idx + 1).toString().padStart(2, '0')}.</span>
                        <span className="text-slate-700 font-medium leading-relaxed text-sm">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <div className={`w-full max-w-2xl mt-4 grid grid-cols-4 gap-2 transition-opacity duration-300 ${showAnswer ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button onClick={() => handleAnswer('again')} className="py-2.5 rounded bg-rose-50 text-rose-700 font-bold border border-rose-200 hover:bg-rose-100 shadow-sm flex flex-col items-center justify-center gap-0.5 transition-colors">
          <span className="text-[13px]">忘记</span>
          <span className="text-[10px] text-rose-400 font-normal hidden sm:inline">&lt; 1分钟</span>
        </button>
        <button onClick={() => handleAnswer('hard')} className="py-2.5 rounded bg-amber-50 text-amber-700 font-bold border border-amber-200 hover:bg-amber-100 shadow-sm flex flex-col items-center justify-center gap-0.5 transition-colors">
          <span className="text-[13px]">困难</span>
          <span className="text-[10px] text-amber-400 font-normal hidden sm:inline">稍后复习</span>
        </button>
        <button onClick={() => handleAnswer('good')} className="py-2.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 hover:bg-emerald-100 shadow-sm flex flex-col items-center justify-center gap-0.5 transition-colors">
          <span className="text-[13px]">良好</span>
          <span className="text-[10px] text-emerald-500 font-normal hidden sm:inline">推迟</span>
        </button>
        <button onClick={() => handleAnswer('easy')} className="py-2.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200 hover:bg-blue-100 shadow-sm flex flex-col items-center justify-center gap-0.5 transition-colors">
          <span className="text-[13px]">简单</span>
          <span className="text-[10px] text-blue-500 font-normal hidden sm:inline">末尾</span>
        </button>
      </div>
    </div>
  );
}

// ============================================
// 3. 主应用组件
// ============================================

export default function App() {
  const [viewMode, setViewMode] = useState<'area' | 'group' | 'anki'>('area');
  const [searchQuery, setSearchQuery] = useState('');

  // 过滤数据
  const filteredProcesses = useMemo(() => {
    if (!searchQuery.trim()) return allProcesses;
    const lowerQ = searchQuery.toLowerCase();
    return allProcesses.filter(p => 
      p.name.toLowerCase().includes(lowerQ) || 
      p.id.includes(lowerQ) ||
      p.area.includes(lowerQ) ||
      p.inputs.some(i => i.toLowerCase().includes(lowerQ)) ||
      p.tools.some(t => t.toLowerCase().includes(lowerQ)) ||
      p.outputs.some(o => o.toLowerCase().includes(lowerQ))
    );
  }, [searchQuery]);

  return (
    <div className="flex flex-col h-screen bg-[#f1f5f9] font-sans overflow-hidden text-slate-900 border-x-2 border-slate-300 mx-auto max-w-7xl shadow-2xl">
      
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-white border-b border-slate-300 shadow-sm shrink-0 gap-4">
        <div className="flex items-center space-x-4">
          <div className="p-2 bg-indigo-600 rounded text-white hidden sm:block">
            <BookOpen className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-slate-800 tracking-tight flex items-baseline">
            PMBOK® ITTO 检索
            <span className="text-indigo-600 ml-2 text-[10px] sm:text-xs font-normal hidden md:inline py-0.5 px-2 bg-indigo-50 rounded border border-indigo-100">
              5大过程组 / 10大知识领域 / 49个管理过程
            </span>
          </h1>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" 
              placeholder="搜索名称, 输入, 输出..." 
              className="w-full bg-slate-50 border border-slate-300 text-slate-800 rounded py-1.5 pl-8 pr-4 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-400 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="hidden lg:flex space-x-2 text-[10px] font-mono text-slate-500 bg-slate-100 px-3 py-1.5 rounded border border-slate-200">
            <span>V6.01.24</span>
            <span className="mx-2 text-slate-300">|</span>
            <span>ADMIN: CORE</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar / Filters (Simulated density layout side section) */}
        <div className="w-56 bg-slate-900 text-slate-300 hidden md:flex flex-col border-r border-slate-800 shrink-0 overflow-y-auto">
          <div className="p-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-slate-800 shrink-0 sticky top-0 bg-slate-900 z-10">视图模式</div>
          <div className="space-y-0.5 p-2 tracking-tight shrink-0">
            <button
              onClick={() => setViewMode('area')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${viewMode === 'area' ? 'bg-indigo-600 text-white font-medium' : 'hover:bg-slate-800'}`}
            >
              <span>按知识域查看</span>
              {viewMode === 'area' && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
            </button>
            <button
              onClick={() => setViewMode('group')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${viewMode === 'group' ? 'bg-indigo-600 text-white font-medium' : 'hover:bg-slate-800'}`}
            >
              <span>按过程组查看</span>
              {viewMode === 'group' && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
            </button>
            <button
              onClick={() => setViewMode('anki')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm transition-colors ${viewMode === 'anki' ? 'bg-indigo-600 text-white font-medium' : 'hover:bg-slate-800'}`}
            >
              <div className="flex items-center gap-2">
                <Lightbulb size={14} className={viewMode === 'anki' ? 'text-indigo-200' : 'text-slate-500'} />
                <span>闪卡记忆模式</span>
              </div>
              {viewMode === 'anki' && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
            </button>
          </div>

          <div className="p-4 text-[10px] uppercase tracking-widest text-slate-500 font-bold border-b border-t border-slate-800 bg-slate-900 sticky top-0 z-10 mt-2">核心术语参考字典</div>
          <div className="p-2 flex-1">
             <ReferenceItem 
                title="项目管理计划" 
                count={18}
                details={[
                  "10个子计划：范围、需求、进度、成本、质量、资源、沟通、风险、采购、干系人管理计划",
                  "3个基准：范围基准、进度基准、成本基准",
                  "5个其他组件：变更管理、配置管理、绩效测量基准、项目生命周期、开发方法"
                ]} 
             />
             <ReferenceItem 
                title="常见项目文件" 
                count={33}
                details={[
                  "活动、估算与进度类：活动属性、活动清单、里程碑清单、持续时间、项目进度、团队与物质分配等",
                  "质量与风险类：指标、控制测量结果、报告、测试评估、风险登记册等",
                  "需求与范围类：需求文件、跟踪矩阵、范围说明书",
                  "沟通与干系人类：沟通记录、干系人登记册",
                  "监控与控制类：假设日志、问题日志、变更日志、经验教训"
                ]} 
             />
             <ReferenceItem 
                title="组织过程资产 (OPAs)" 
                details={[
                  "过程、政策和程序：指南、标准、模板、生命周期、变更控制程序等",
                  "组织知识库：历史信息、经验教训知识库、项目档案、配置管理、财务数据库"
                ]} 
             />
             <ReferenceItem 
                title="事业环境因素 (EEFs)" 
                details={[
                  "组织内部：文化/结构/治理、设施、基础设施、信息技术软件",
                  "组织外部：市场条件、社会文化影响、法律限制、各种数据库、学术研究、政府标准"
                ]} 
             />
          </div>

          <div className="p-4 mt-auto border-t border-slate-800 shrink-0 bg-slate-900 sticky bottom-0">
             <div className="text-[10px] text-slate-500 uppercase text-center">{filteredProcesses.length} 个结果</div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#f1f5f9]">
          
          {/* Mobile Control Panel */}
          <div className="flex md:hidden justify-center mb-6">
            <div className="bg-slate-200 p-1 rounded inline-flex w-full">
              <button
                onClick={() => setViewMode('area')}
                className={`flex-1 px-4 py-1.5 rounded text-xs font-semibold transition-all ${viewMode === 'area' ? 'bg-white text-slate-900 shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-800'}`}
              >
                按知识域
              </button>
              <button
                onClick={() => setViewMode('group')}
                className={`flex-1 px-4 py-1.5 rounded text-xs font-semibold transition-all ${viewMode === 'group' ? 'bg-white text-slate-900 shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-800'}`}
              >
                按过程组
              </button>
              <button
                onClick={() => setViewMode('anki')}
                className={`flex-1 px-2 py-1.5 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1 ${viewMode === 'anki' ? 'bg-white text-slate-900 shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-800'}`}
              >
                <Lightbulb size={12} />
                闪卡
              </button>
            </div>
          </div>

          {/* Content List / Anki Mode */}
          {viewMode === 'anki' ? (
            <AnkiMode processes={allProcesses} />
          ) : (
            <div>
              {filteredProcesses.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                  <p className="text-sm">未找到匹配的条目</p>
                  <p className="text-xs mt-2 text-slate-400">尝试更换搜索词，例如："风险", "章程", 或 "输入名称"</p>
                </div>
              ) : (
                viewMode === 'area' ? (
                knowledgeAreas.map(area => {
                  const areaProcs = filteredProcesses.filter(p => p.area === area);
                  return <SectionGroup 
                    key={area} 
                    title={area} 
                    icon={<Layers size={16} />} 
                    processes={areaProcs} 
                    defaultOpen={searchQuery !== '' || area === '整合管理'} 
                  />;
                })
              ) : (
                processGroups.map(group => {
                  const groupProcs = filteredProcesses.filter(p => p.group === group);
                  return <SectionGroup 
                    key={group} 
                    title={`${group}过程组`} 
                    icon={<BookOpen size={16} />} 
                    processes={groupProcs} 
                    defaultOpen={searchQuery !== '' || group === '启动'} 
                  />;
                })
              )
            )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
