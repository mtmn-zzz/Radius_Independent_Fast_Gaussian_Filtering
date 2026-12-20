window.projectContent = {
  "lang": "en",
  "pageTitle": "StreamGauss:Jointly Optimized Shrink-Filter-Enlarge Gaussian Blur with a Lower Error Bound",
  "title": "StreamGauss:<br/>Jointly Optimized Shrink-Filter-Enlarge Gaussian Blur <br/>with a Lower Error Bound",
  "venue": "SIGGRAPH 2027",
  "authors": [
    {
      "label": "Liuye Zhao",
      "url": "",
      "mark": "* 1"
    },
    {
      "label": "",
      "url": "",
      "mark": ""
    },
    {
      "label": "",
      "url": "",
      "mark": ""
    },
    {
      "label": "",
      "url": "",
      "mark": ""
    }
  ],
  "authorNote": "",
  "affiliations": [
    {
      "mark": "1",
      "label": "State Key Lab of CAD&CG, Zhejiang University"
    }
  ],
  "logos": [
    
  ],
  "groupLogo": 
    null,
  "videos": [
    {
      "src":"content/videos/S03_Texture_Denim_top_left.mp4",
      "label": "Denim",
      "width":"100%"
    },
    {
      "src": "content/videos/S08_Photo_Apples_top_left.mp4",
      "label": "Apples",
      "width":"100%"
    },
    {
      "src": "content/videos/S13_HDR_BigfootPass_top_left.mp4",
      "label": "BigfootPass",
      "width":"100%"
    },
    {
      "src": "content/videos/S19_Video_TearsOfSteel_top_left.mp4",
      "label": "TearsOfSteel",
      "width":"100%"
    },
    {
      "src": "content/videos/S24_Video_Sparks_top_left.mp4",
      "label": "Sparks",
      "width":"100%"
    }
  ],
  "abstractHeading": "Abstract",
  "methodHeading":"Method",
  "evaluationHeading": "Evaluation",
  "resultHeading": "Result",
  "referencesHeading": "References",
  "abstractHtml": "Large-radius Gaussian blur is evaluated every frame in bloom, glare and translucent user interfaces, yet fast approximations either pass over the full-resolution image several times or give up accuracy and stability under translation.The shrink--filter--enlarge (downsample--filter--upsample) pipeline avoids the extra passes, but its stages have so far been designed one at a time, with closed-form kernels.<br/> <br/>We present StreamGauss, which treats the pipeline as one linear operator and optimizes the weights of all stages jointly against the exact Gaussian at every pixel position.We prove a lower bound on the error of every such separable pipeline, attained by ideal filters; it depends on the standard deviation on the small image and, with an empirical margin, yields a simple rule for the shrink factor.<br/> <br/>Our GPU implementation reads and writes the image once, whatever the standard deviation.On an NVIDIA RTX 3060 at 1920 times 1088 with 16-bit floating-point channels, it takes 1.1 to 1.5 × as long as a copy at the standard deviations of our comparison, from 6 to 128 pixels, and at most 1.9 times in between; from 8 pixels on, its mean PSNR is within 0.02 dB of that of the exact result rounded to 16 bits.<br/> <br/>It is about 15 dB or more stable under translation than every previous blur that reduces the resolution, and in the same kernels, joint instead of closed-form weights lower the worst loss from 17 to 0.27 dB.Since one shrink and one enlargement serve several standard deviations, a bloom of several radii also reads and writes the image once.",
  "methodHtml": "StreamGauss blurs an image with a Gaussian of standard deviation σ in three stages. It shrinks the image by an integer factor S (D), filters the smaller image with a short filter (C), and enlarges the result (U). Offline, a lower bound on the approximation error determines S and the filter length. A single optimization jointly determines the weights of all three stages without training data. These weights depend only on σ.<br/><br/>At runtime, downsampling is performed in the first GPU kernel, while filtering and upsampling are fused into the second.",
  "evaluationHtml": "<p> We run all experiments on an NVIDIA RTX 3060 with CUDA 12.6 and repeat the comparison on an RTX 4060 Laptop GPU. Unless stated otherwise, images have 1920 × 1088 pixels with four 16-bit floating-point channels, and σ takes nine values from 6 to 128; every method is warmed up for at least 300 ms and timed over nine batches of calls. A copy, our unit of cost, takes 0.104 ms. Our test set comprises 128 images in eight categories: photographs [Bychkovsky et al. 2011; Dang-Nguyen et al. 2015], high-dynamic-range photographs [Fairchild 2007], environment maps and textures [Poly Haven 2026], fluorescence microscopy [Ljosa et al. 2012], astronomical images [ESA/Hubble 2026; ESA/Webb 2026], and frames of five films [Blender Foundation 2010, 2012; Blender Institute 2015; Netflix 2026], three of them mastered in high dynamic range; ten synthetic images designed to stress filters, such as isolated impulses and stripes at the Nyquist frequency, are reported separately. </p>",
  "charts": [
    {
      "src": "content/images/Artboard 19.png",
      "label": "Graph for quality evaluation"
    },
    {
      "src": "content/images/Artboard 22.png",
      "label": "Graph for perfomance evaluation"
    }
  ],
  "resultVideo": {
    "type": "file",
    "src": "content/videos/StreamGauss_demo_1080p.mp4",
    "label": "StreamGauss results with English narration"
  },
  "references": [
    "Blender Foundation. 2010. Sintel. Open movie, CC BY 3.0; 4K 16-bit TIFF frames from https://media.xiph.org/sintel/. https://studio.blender.org/films/sintel/ Accessed 4 December 2026.",
    "Blender Foundation. 2012. Tears of Steel. Open movie, CC BY 3.0; scene-linear EXR frames from https://media.xiph.org/tearsofsteel/. https://studio.blender.org/films/tears-of-steel/ Accessed 4 December 2026.",
    "Blender Institute. 2015. Cosmos Laundromat: First Cycle. Open movie, CC BY 4.0; HDR master distributed by Netflix Open Content. https://studio.blender.org/films/cosmos-laundromat/ Accessed 4 December 2026.",
    "Vladimir Bychkovsky, Sylvain Paris, Eric Chan, and Frédo Durand. 2011. Learning Photographic Global Tonal Adjustment with a Database of Input/Output Image Pairs. In Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR). IEEE, Piscataway, NJ, USA, 97–104. doi:10.1109/CVPR.2011.5995332",
    "Duc-Tien Dang-Nguyen, Cecilia Pasquini, Valentina Conotter, and Giulia Boato. 2015. RAISE: A Raw Images Dataset for Digital Image Forensics. In Proceedings of the 6th ACM Multimedia Systems Conference. ACM, New York, NY, USA, 219–224. doi:10.1145/2713168.2713194",
    "ESA/Hubble. 2026. Top 100 Images. Image archive, CC BY 4.0 with a credit line per image. https://esahubble.org/images/archive/top100/ Accessed 4 December 2026.",
    "ESA/Webb. 2026. Top 100 Images. Image archive, CC BY 4.0 with a credit line per image. https://esawebb.org/images/archive/top100/ Accessed 4 December 2026.",
    "Mark D. Fairchild. 2007. The HDR Photographic Survey. Color and Imaging Conference 15, 1 (2007), 233–238. doi:10.2352/CIC.2007.15.1.art00044",
    "Vebjorn Ljosa, Katherine L. Sokolnicki, and Anne E. Carpenter. 2012. Annotated High-Throughput Microscopy Image Sets for Validation. Nature Methods 9, 7 (2012), 637. doi:10.1038/nmeth.2083",
    "Netflix. 2026. Netflix Open Content. Test titles Meridian and Sparks, and the HDR master of Cosmos Laundromat; CC BY 4.0. https://opencontent.netflix.com Accessed 2 December 2026.",
    "Poly Haven. 2026. Poly Haven: HDRIs and Textures. Public asset library. https://polyhaven.com Accessed 2 December 2026."
  ],
  "footerLinks": [
    {
      "url": "http://www-sop.inria.fr/reves/Basilic/2021/KPLD21/",
      "icon": "fas fa-file-pdf",
      "label": "Publication"
    },
    {
      "url": "#top",
      "icon": "fab fa-github",
      "label": "Back to top"
    }
  ],
};
