// ==UserScript==
// @name         豆包图片替换（圆形裁剪版）
// @namespace    http://tampermonkey.net/
// @version      0.5
// @description  替换图片并自动裁剪为圆形
// @author       cceli
// @match        https://www.doubao.com/chat/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=doubao.com
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // 新图片URL
    const newImageUrl = 'https://img2.huashi6.com/images/resource/2021/04/27/h89431744p4.png?imageMogr2/quality/75/interlace/1/thumbnail/1400x/gravity/North/crop/1400x1960/format/webp';
    // 圆形裁剪样式（核心）
    const circleStyles = `
        border-radius: 50% !important; /* 圆形关键属性 */
        object-fit: cover !important; /* 图片自适应裁剪，避免拉伸 */
        overflow: hidden !important;
        display: block !important;
    `;

    // 手动选择图片工具
    function showSelectTool() {
        alert('30秒内点击要替换的图片，将自动设置为圆形！');

        const handleClick = (e) => {
            if (e.target.tagName === 'IMG') {
                const img = e.target;
                replaceAndCircleImage(img);
                document.removeEventListener('click', handleClick);
                alert('图片已替换为圆形！');
            }
        };

        document.addEventListener('click', handleClick);
        setTimeout(() => {
            document.removeEventListener('click', handleClick);
            if (!document.querySelector(`img[src*="${newImageUrl.split('?')[0]}"]`)) {
                alert('手动选择超时，请刷新重试');
            }
        }, 30000);
    }

    // 替换图片并应用圆形样式
    function replaceAndCircleImage(img) {
        // 替换图片源
        img.src = newImageUrl;
        if (img.srcset) img.srcset = newImageUrl;

        // 应用圆形样式（直接写在元素style上，优先级最高）
        img.style.cssText += circleStyles;

        // 处理父元素可能的限制（如果父元素有圆角限制，同步修改）
        const parent = img.parentElement;
        if (parent) {
            parent.style.overflow = 'hidden !important';
            parent.style.borderRadius = '50% !important'; // 确保父容器不遮挡圆形
        }

        // 防框架覆盖
        const originalSetAttr = img.setAttribute;
        img.setAttribute = function(name, value) {
            if (name === 'src' && value !== newImageUrl) {
                originalSetAttr.call(this, 'src', newImageUrl);
            } else if (name === 'style') {
                // 保留圆形样式，覆盖框架的样式修改
                originalSetAttr.call(this, 'style', value + circleStyles);
            } else {
                originalSetAttr.call(this, name, value);
            }
        };
    }

    // 自动定位并处理
    function autoLocate() {
        const possibleSelectors = ['aside img', '.avatar img', 'nav img', 'div[class*="profile"] img'];
        for (const selector of possibleSelectors) {
            const img = document.querySelector(selector);
            if (img) {
                replaceAndCircleImage(img);
                return;
            }
        }
        showSelectTool(); // 自动定位失败则手动选择
    }

    setTimeout(autoLocate, 2000);
})();