import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { __, sprintf } from '@wordpress/i18n';

import Demos from '../../../../bpl-tools/Admin/Demos';
import PricingBase from '../../../../bpl-tools/Admin/Pricing/Base';
import FeatureCompareBase from '../../../../bpl-tools/Admin/FeatureCompare/Base';
import OurPlugins from '../../../../bpl-tools/Admin/OurPlugins';
import Welcome from '../../../../bpl-tools/Admin/Welcome/Free';

import Layout from './Layout';
import { demoInfo, pricingInfo, productInfo, welcomeInfo } from '../utils/data';

// Plain wording for the comparison page ("what Pro adds"), instead of the shared defaults that say "unlock".
const proOnlyCount = productInfo.plans[1].features.length - productInfo.plans[0].features.length;
const compareHero = {
    description: sprintf(
        /* translators: %d: Number of features only in the Pro version. */
        __('See what the Pro version adds: %d features are in Pro only.', 'html5-video-player'),
        proOnlyCount
    )
};
const compareCta = { title: __('Get more features with Pro', 'html5-video-player') };

const App = (props) => {
    const { adminUrl } = props;

    return <Router>
        <Routes>
            <Route path='/' element={<Layout {...props} />}>
                <Route index element={<Welcome {...props} {...welcomeInfo(adminUrl, props.editor)} />} />

                <Route path='welcome' element={<Welcome {...props} {...welcomeInfo(adminUrl, props.editor)} />} />

                <Route path='demos' element={<Demos {...props} demoInfo={demoInfo} />} />

                <Route path='pricing' element={<PricingBase pricingInfo={pricingInfo} options={{}} product={productInfo} {...props} />} />

                <Route path='feature-comparison' element={<FeatureCompareBase plans={['free', 'pro']} product={productInfo} hero={compareHero} ctaBanner={compareCta} {...props} />} />

                <Route path='our-plugins' element={<OurPlugins {...props} />} />

                <Route path='*' element={<Navigate to='/welcome' replace />} />
            </Route>
        </Routes>
    </Router>
}
export default App;